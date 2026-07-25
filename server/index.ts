import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { registerAdminRoutes } from "./adminRoutes";
import { registerAdminApprovalRoutes } from "./adminApprovalRoutes";
import { registerSubscriptionRoutes } from "./subscriptionRoutes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Security headers middleware
app.use((req, res, next) => {
  // Prevent XSS attacks
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Content Security Policy - basic protection
  res.setHeader('Content-Security-Policy', 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: https:; " +
    "font-src 'self' data:;"
  );
  
  // Prevent information leakage
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  next();
});

app.use(express.json({ limit: '10mb' })); // Limit payload size
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);
  registerAdminRoutes(app);
  registerAdminApprovalRoutes(app);
  registerSubscriptionRoutes(app);

  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    
    // Δεν αποκαλύπτουμε εσωτερικές πληροφορίες σε παραγωγικό περιβάλλον
    let message = "Εσωτερικό σφάλμα συστήματος";
    
    // Μόνο για γνωστά σφάλματα ασφαλείας
    if (status === 401) {
      message = "Μη εξουσιοδοτημένη πρόσβαση";
    } else if (status === 403) {
      message = "Δεν έχετε δικαιώματα για αυτή την ενέργεια";
    } else if (status === 404) {
      message = "Η σελίδα δεν βρέθηκε";
    } else if (status === 429) {
      message = "Πάρα πολλές αιτήσεις";
    } else if (status === 400) {
      message = "Μη έγκυρα δεδομένα";
    }

    // Log εσωτερικά το πραγματικό σφάλμα
    console.error(`Error ${status} on ${req.method} ${req.path}:`, err.message);

    res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
