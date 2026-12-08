import project from "../../../../project.json" with { type: "json" };
import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
	title: {
		default: project.title,
		template: `%s | ${project.title}`,
	},
};

const RootLayout = ({ children }: { children: ReactNode }) => {
	return (
		<html lang="en">
			<body className="min-h-dvh flex flex-col bg-uswds-gray-90 text-white antialiased">
				<header className="bg-uswds-gray-80 p-4 flex items-center justify-between gap-4">
					<a
						href="#main"
						className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-neutral-900 focus:px-4 focus:py-2 focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-blue-500"
					>
						Skip to main content
					</a>
					<div className="flex items-center gap-4">
						<h1>ZFS</h1>
					</div>
					<nav>
						<ul>
							<li>
								<Link href="/about">About</Link>
							</li>
						</ul>
					</nav>
				</header>
				{children}
				<footer className="bg-uswds-gray-80 p-4">
					<span>
						© 2024–{new Date().getUTCFullYear()} • {project.title}
					</span>
				</footer>
			</body>
		</html>
	);
};
export default RootLayout;
