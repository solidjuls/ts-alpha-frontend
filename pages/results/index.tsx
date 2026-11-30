import Head from "next/head";
import Results from "components/Results";

export default function ResultsPage() {
  return (
    <>
      <Head>
        <title>Game Results - Twilight Struggle</title>
        <meta
          name="description"
          content="Browse all game results from Twilight Struggle tournaments. Filter by players, tournaments, and games with videos."
        />
        <link rel="icon" href="/ts-icon.webp" />
      </Head>
      <Results />
    </>
  );
}
