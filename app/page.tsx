import Navbar from "@/components/Navbar";
import ScrollSequence from "@/components/ScrollSequence";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-[#0050FF]/30 selection:text-white">
      <Navbar />
      <ScrollSequence />

      {/* Extra space at the bottom if needed for footer credits */}
      <footer className="w-full bg-[#050505] py-12 text-center text-sm font-medium text-white/30 border-t border-white/5">
        <p>© {new Date().getFullYear()} Nothing Technology Limited. All rights reserved.</p>
        <div className="mt-4 flex justify-center space-x-6 text-white/50">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
        </div>
      </footer>
    </main>
  );
}
