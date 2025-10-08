import RevealAssignment from "@/components/RevealAssignment";

interface RevealPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export default function RevealPage({ searchParams }: RevealPageProps) {
  const encryptedDataParam = searchParams.data;
  const encryptedData = Array.isArray(encryptedDataParam)
    ? encryptedDataParam[0]
    : encryptedDataParam ?? "";

  return <RevealAssignment encryptedData={encryptedData} />;
}
