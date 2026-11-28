import Head from "next/head";
import Homepage from "components/Homepage";

export default function Home() {
  return (
    <>
      <Head>
        <title>Twilight Struggle League</title>
        <meta
          name="description"
          content="The TS league for all levels of players. Eleven divisions of eleven, each player meets every rival in their division once."
        />
        <link rel="icon" href="/ts-icon.webp" />
      </Head>
      <Homepage />
    </>
  );
}
