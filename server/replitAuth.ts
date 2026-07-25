import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: 'strict',
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  const userId = claims["sub"];
  console.log("Upserting user with claims:", { userId, email: claims["email"] });
  
  try {
    // Check if user already exists
    const existingUser = await storage.getUserById(userId);
    
    if (!existingUser) {
      console.log("Creating new user and agency");
      // Create agency for new user
      const agencyName = claims["first_name"] ? 
        `Τουριστικό Γραφείο ${claims["first_name"]}` : 
        "Νέο Τουριστικό Γραφείο";
      
      // Δημιουργία νέου πρακτορείου για το χρήστη
      const agency = await storage.createAgency({
        name: agencyName,
        email: claims["email"] || "",
      });
      
      console.log("Created agency:", agency);
      
      // Δημιουργία του χρήστη και σύνδεση με το πρακτορείο
      // Δημιουργία του αντικειμένου χρήστη με τον ασφαλή τρόπο
      const userData: Record<string, any> = {
        id: userId,
        name: `${claims["first_name"] || ""} ${claims["last_name"] || ""}`.trim() || "Χρήστης",
        email: claims["email"] || "",
        password: "", // Δεν χρησιμοποιείται με Replit Auth
        agencyId: agency.id,
        role: "admin",
        status: "active"
      };
      
      // Προσθέτουμε μόνο τις τιμές που δεν είναι null
      if (claims["first_name"] !== null) userData.firstName = claims["first_name"] || undefined;
      if (claims["last_name"] !== null) userData.lastName = claims["last_name"] || undefined;
      if (claims["profile_image_url"] !== null) userData.profileImageUrl = claims["profile_image_url"] || undefined;
      
      const newUser = await storage.createAgencyUser(userData);
      
      console.log("Created user:", newUser);
      return newUser;
    } else {
      console.log("Updating existing user:", existingUser);
      // Ενημέρωση υπάρχοντος χρήστη
      // Διασφαλίζουμε ότι δεν περνάμε null τιμές
      const updateData: Record<string, any> = {
        name: `${claims["first_name"] || ""} ${claims["last_name"] || ""}`.trim() || existingUser.name,
        email: claims["email"] || existingUser.email
      };
      
      // Προσθέτουμε μόνο τις τιμές που δεν είναι null
      if (claims["first_name"] !== null) updateData.firstName = claims["first_name"] || undefined;
      if (claims["last_name"] !== null) updateData.lastName = claims["last_name"] || undefined;
      if (claims["profile_image_url"] !== null) updateData.profileImageUrl = claims["profile_image_url"] || undefined;
      
      const updatedUser = await storage.updateAgencyUser(userId, updateData);
      
      console.log("Updated user:", updatedUser);
      return updatedUser;
    }
  } catch (error) {
    console.error("Error upserting user:", error);
    throw error;
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: any
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  for (const domain of process.env
    .REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/dashboard",
      failureRedirect: "/api/login",
      failureMessage: true
    })(req, res, next);
  });
  
  // Διαδρομή για τον έλεγχο της κατάστασης σύνδεσης
  app.get("/api/auth/status", (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ authenticated: true, user: req.user });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // Σταδιακή ενεργοποίηση authentication - προστατεύουμε μόνο admin endpoints προς το παρόν
  const url = req.url;
  
  // Επιτρέπουμε πρόσβαση σε βασικές λειτουργίες χωρίς authentication
  const publicEndpoints = [
    '/api/ships',
    '/api/routes',
    '/api/availability',
    '/api/agencies',
    '/api/test-route-creation',
    '/api/shipowner-auth/login',
    '/api/shipowner-auth/register'
  ];
  
  // Προστατευμένα development endpoints
  const protectedDevEndpoints = [
    '/api/owner/users-dev',
    '/api/owner/agencies-dev', 
    '/api/owner/bookings-dev',
    '/api/owner/shipowners-dev'
  ];
  
  // Ελέγχουμε αν είναι δημόσιο endpoint
  if (publicEndpoints.some(endpoint => url.startsWith(endpoint))) {
    return next();
  }
  
  // Προστατεύουμε admin endpoints και development endpoints
  if (url.startsWith('/api/admin/') || protectedDevEndpoints.some(endpoint => url.startsWith(endpoint))) {
    const user = req.user as any;

    if (!req.isAuthenticated || !req.isAuthenticated() || !user?.expires_at) {
      return res.status(401).json({ message: "Μη εξουσιοδοτημένη πρόσβαση" });
    }

    const now = Math.floor(Date.now() / 1000);
    if (now <= user.expires_at) {
      return next();
    }

    const refreshToken = user.refresh_token;
    if (!refreshToken) {
      return res.status(401).json({ message: "Μη εξουσιοδοτημένη πρόσβαση" });
    }

    try {
      const config = await getOidcConfig();
      const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
      updateUserSession(user, tokenResponse);
      return next();
    } catch (error) {
      return res.status(401).json({ message: "Μη εξουσιοδοτημένη πρόσβαση" });
    }
  }
  
  // Για όλα τα άλλα endpoints, επιτρέπουμε πρόσβαση προς το παρόν
  return next();
};
