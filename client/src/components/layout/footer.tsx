import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-primary-dark text-white py-4">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-sm">&copy; {new Date().getFullYear()} ΘαλάσσιεςΔιαδρομές - Όλα τα δικαιώματα διατηρούνται</p>
          </div>
          <div className="flex space-x-4">
            <Link href="/terms" className="text-white hover:text-accent transition duration-200">
              Όροι Χρήσης
            </Link>
            <Link href="/privacy" className="text-white hover:text-accent transition duration-200">
              Πολιτική Απορρήτου
            </Link>
            <Link href="/contact" className="text-white hover:text-accent transition duration-200">
              Επικοινωνία
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
