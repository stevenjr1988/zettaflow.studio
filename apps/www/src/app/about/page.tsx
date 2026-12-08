import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

const Page = () => {
	return (
		<main className="flex-1 flex flex-col p-4">
			<h1 className="text-5xl">About</h1>
		</main>
	);
};

export default Page;
