"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Navbar() {
	const pathname = usePathname()

	const links = [
		{ href: "/", label: "ポケモン図鑑" },
		{ href: "/favorites", label: "お気に入り" },
	]

	return (
		<nav className="bg-red-600 text-white shadow-lg">
			<div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-6">
				<Link href="/" className="text-xl font-bold tracking-wide">
					Pokédex
				</Link>
				<div className="flex gap-4">
					{links.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className={`px-3 py-1 rounded transition-colors ${
								pathname === link.href
									? "bg-red-800 font-semibold"
									: "hover:bg-red-700"
							}`}
						>
							{link.label}
						</Link>
					))}
				</div>
			</div>
		</nav>
	)
}
