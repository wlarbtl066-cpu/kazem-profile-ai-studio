import { Background3D } from './components/Background3D';
import { ProfileCard } from './components/ProfileCard';

export default function App() {
  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#07090F] text-slate-100">
      <Background3D />

      <main className="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <ProfileCard />
      </main>
    </div>
  );
}
