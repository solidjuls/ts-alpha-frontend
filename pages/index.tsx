import Head from "next/head";
import Homepage from "components/Homepage";

export default function Home() {
  return (
    <>
      <Head>
        <title>Twilight Struggle</title>
        <meta
          name="description"
          content="TS tournaments for all levels of players"
        />
        <link rel="icon" href="/ts-icon.webp" />
      </Head>
      <Homepage />
    </>
  );
}
