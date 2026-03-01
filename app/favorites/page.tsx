"use client"

import { useQueries } from "@tanstack/react-query"
import Image from "next/image"
import Link from "next/link"
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites"
import { fetchPokemonDetail, getPokemonImageUrl } from "@/lib/pokemon-api"

export default function FavoritesPage() {
	const { data: favorites = [], isLoading: isFavLoading } = useFavorites()
	const toggleFavorite = useToggleFavorite()

	// お気に入りの各ポケモンの詳細を並列取得
	const pokemonQueries = useQueries({
		queries: favorites.map((name) => ({
			queryKey: ["pokemon", name],
			queryFn: () => fetchPokemonDetail(name),
			staleTime: 5 * 60 * 1000,
		})),
	})

	if (isFavLoading) {
		return (
			<div className="flex justify-center items-center min-h-[50vh]">
				<div className="text-xl text-gray-500 animate-pulse">読み込み中...</div>
			</div>
		)
	}

	if (favorites.length === 0) {
		return (
			<div className="text-center py-20">
				<p className="text-6xl mb-4">☆</p>
				<h1 className="text-2xl font-bold mb-2">お気に入りがありません</h1>
				<p className="text-gray-500 mb-4">
					ポケモンの☆をタップしてお気に入りに追加しましょう
				</p>
				<Link
					href="/"
					className="inline-block bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700 transition-colors"
				>
					ポケモン図鑑へ
				</Link>
			</div>
		)
	}

	return (
		<div>
			<h1 className="text-3xl font-bold mb-6">
				お気に入り ({favorites.length})
			</h1>

			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
				{pokemonQueries.map((query, index) => {
					const name = favorites[index]

					if (query.isLoading) {
						return (
							<div
								key={name}
								className="bg-white rounded-xl shadow-md p-4 animate-pulse"
							>
								<div className="h-32 bg-gray-200 rounded mb-2" />
								<div className="h-4 bg-gray-200 rounded w-2/3 mx-auto" />
							</div>
						)
					}

					const pokemon = query.data
					if (!pokemon) return null

					const artwork =
						pokemon.sprites.other["official-artwork"].front_default ??
						getPokemonImageUrl(pokemon.id)

					return (
						<div
							key={name}
							className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-4 relative"
						>
							<button
								type="button"
								onClick={() => toggleFavorite.mutate(name)}
								className="absolute top-3 right-3 text-2xl z-10 hover:scale-110 transition-transform"
								aria-label="お気に入りから削除"
							>
								★
							</button>

							<Link href={`/pokemon/${name}`}>
								<div className="flex flex-col items-center">
									<span className="text-gray-600 text-sm self-start">
										#{String(pokemon.id).padStart(3, "0")}
									</span>
									{artwork && (
										<Image
											src={artwork}
											alt={name}
											width={120}
											height={120}
											className="mb-2"
											unoptimized
										/>
									)}
									<p className="text-lg font-semibold capitalize text-gray-900">
										{name}
									</p>
									<div className="flex gap-1 mt-1">
										{pokemon.types.map((t) => (
											<span
												key={t.type.name}
												className="text-xs text-gray-700 capitalize"
											>
												{t.type.name}
											</span>
										))}
									</div>
								</div>
							</Link>
						</div>
					)
				})}
			</div>
		</div>
	)
}
