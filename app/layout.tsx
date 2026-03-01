import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/navbar"
import Providers from "./providers"

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
})

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
})

export const metadata: Metadata = {
	title: "ポケモン図鑑 - TanStack Query学習",
	description: "TanStack Queryを学ぶためのポケモン図鑑アプリ",
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="ja">
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}
			>
				<Providers>
					<Navbar />
					<main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
				</Providers>
			</body>
		</html>
	)
}
