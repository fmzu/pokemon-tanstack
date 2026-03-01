"use client"

import { useQuery } from "@tanstack/react-query"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites"
import { fetchPokemonDetail } from "@/lib/pokemon-api"

// タイプ名に対応する色
const typeColors: Record<string, string> = {
	normal: "bg-gray-400",
	fire: "bg-red-500",
	water: "bg-blue-500",
	electric: "bg-yellow-400",
	grass: "bg-green-500",
	ice: "bg-blue-200",
	fighting: "bg-red-700",
	poison: "bg-purple-500",
	ground: "bg-yellow-600",
	flying: "bg-indigo-300",
	psychic: "bg-pink-500",
	bug: "bg-lime-500",
	rock: "bg-yellow-800",
	ghost: "bg-purple-700",
	dragon: "bg-indigo-600",
	dark: "bg-gray-700",
	steel: "bg-gray-400",
	fairy: "bg-pink-300",
}

// ステータス名の日本語対応
const statNames: Record<string, string> = {
	hp: "HP",
	attack: "こうげき",
	defense: "ぼうぎょ",
	"special-attack": "とくこう",
	"special-defense": "とくぼう",
	speed: "すばやさ",
}

export default function PokemonDetailPage() {
	const params = useParams()
	const name = params.name as string

	const {
		data: pokemon,
		isLoading,
		isError,
		error,
	} = useQuery({
		queryKey: ["pokemon", name],
		queryFn: () => fetchPokemonDetail(name),
	})

	const { data: favorites = [] } = useFavorites()
	const toggleFavorite = useToggleFavorite()
	const isFav = favorites.includes(name)

	if (isLoading) {
		return (
			<div className="flex justify-center items-center min-h-[50vh]">
				<div className="text-xl text-gray-500 animate-pulse">
					ポケモンデータを読み込み中...
				</div>
			</div>
		)
	}

	if (isError) {
		return (
			<div className="flex justify-center items-center min-h-[50vh]">
				<div className="text-red-500 text-center">
					<p className="text-xl font-bold mb-2">エラーが発生しました</p>
					<p>{error.message}</p>
					<Link href="/" className="mt-4 inline-block text-blue-500 underline">
						一覧に戻る
					</Link>
				</div>
			</div>
		)
	}

	if (!pokemon) return null

	const artwork =
		pokemon.sprites.other["official-artwork"].front_default ??
		pokemon.sprites.front_default

	return (
		<div>
			<Link
				href="/"
				className="text-blue-500 hover:underline mb-4 inline-block"
			>
				← 一覧に戻る
			</Link>

			<div className="bg-white rounded-xl shadow-lg p-6">
				<div className="flex flex-col md:flex-row gap-8">
					{/* 画像セクション */}
					<div className="flex flex-col items-center md:w-1/3">
						{artwork && (
							<Image
								src={artwork}
								alt={pokemon.name}
								width={256}
								height={256}
								className="mb-4"
								unoptimized
							/>
						)}
						<div className="flex items-center gap-3">
							<h1 className="text-3xl font-bold capitalize text-gray-900">
								{pokemon.name}
							</h1>
							<button
								type="button"
								onClick={() => toggleFavorite.mutate(name)}
								className="text-3xl hover:scale-110 transition-transform"
								aria-label={isFav ? "お気に入りから削除" : "お気に入りに追加"}
							>
								{isFav ? "★" : "☆"}
							</button>
						</div>
						<p className="text-gray-600 text-lg">
							#{String(pokemon.id).padStart(3, "0")}
						</p>

						{/* タイプ */}
						<div className="flex gap-2 mt-3">
							{pokemon.types.map((t) => (
								<span
									key={t.type.name}
									className={`${typeColors[t.type.name] || "bg-gray-400"} text-white px-3 py-1 rounded-full text-sm capitalize`}
								>
									{t.type.name}
								</span>
							))}
						</div>
					</div>

					{/* 情報セクション */}
					<div className="flex-1">
						{/* 基本情報 */}
						<div className="grid grid-cols-2 gap-4 mb-6">
							<div className="bg-gray-50 rounded-lg p-3 text-center">
								<p className="text-gray-700 text-sm">たかさ</p>
								<p className="text-xl font-semibold text-gray-900">
									{(pokemon.height / 10).toFixed(1)} m
								</p>
							</div>
							<div className="bg-gray-50 rounded-lg p-3 text-center">
								<p className="text-gray-700 text-sm">おもさ</p>
								<p className="text-xl font-semibold text-gray-900">
									{(pokemon.weight / 10).toFixed(1)} kg
								</p>
							</div>
						</div>

						{/* とくせい */}
						<div className="mb-6">
							<h2 className="text-lg font-semibold mb-2 text-gray-900">
								とくせい
							</h2>
							<div className="flex gap-2 flex-wrap">
								{pokemon.abilities.map((a) => (
									<span
										key={a.ability.name}
										className={`px-3 py-1 rounded-full text-sm capitalize ${
											a.is_hidden
												? "bg-gray-200 text-gray-800 border border-dashed border-gray-400"
												: "bg-blue-100 text-blue-700"
										}`}
									>
										{a.ability.name}
										{a.is_hidden && " (隠れ)"}
									</span>
								))}
							</div>
						</div>

						{/* ステータス */}
						<div>
							<h2 className="text-lg font-semibold mb-2 text-gray-900">
								ステータス
							</h2>
							<div className="space-y-2">
								{pokemon.stats.map((s) => (
									<div key={s.stat.name} className="flex items-center gap-3">
										<span className="w-24 text-sm text-gray-800 text-right">
											{statNames[s.stat.name] || s.stat.name}
										</span>
										<span className="w-10 text-sm font-semibold text-right text-gray-900">
											{s.base_stat}
										</span>
										<div className="flex-1 bg-gray-200 rounded-full h-3">
											<div
												className="bg-red-500 h-3 rounded-full transition-all"
												style={{
													width: `${Math.min((s.base_stat / 255) * 100, 100)}%`,
												}}
											/>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
