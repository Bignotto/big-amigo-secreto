import SecretSantaApp from "@/components/SecretSantaApp";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-slate-900">
          Big Amigo Secreto
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Cadastre os participantes, realize o sorteio e compartilhe links
          criptografados. Nada sai do seu navegador.
        </p>
      </header>
      <SecretSantaApp />
    </main>
  );
}
