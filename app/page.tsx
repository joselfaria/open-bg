import Generator from "@/components/Generator";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8">
      <h1 className="mb-10 text-4xl font-bold tracking-tight">
        Wallpaper Generator
      </h1>
      <Generator />
    </main>
  );
}
