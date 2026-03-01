"use client"

import { memo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import Image from "next/image"
import Link from "next/link"
import {
	extractIdFromUrl,
	fetchPokemonDetail,
	getPokemonImageUrl,
} from "@/lib/pokemon-api"

interface PokemonCardProps {
	name: string
	url: string
	/** リスト内のインデックス（LCP最適化用） */
	index?: number
	/** お気に入り状態 */
	isFav: boolean
	/** お気に入りトグルコールバック */
	onToggleFavorite: (name: string) => void
}

export default memo(function PokemonCard({
	name,
	url,
	index,
	isFav,
	onToggleFavorite,
}: PokemonCardProps) {
	const queryClient = useQueryClient()
	const id = extractIdFromUrl(url)
	const imageUrl = getPokemonImageUrl(id)

	// ホバー時にプリフェッチ（詳細ページの先読み）
	const handlePrefetch = () => {
		queryClient.prefetchQuery({
			queryKey: ["pokemon", name],
			queryFn: () => fetchPokemonDetail(name),
			staleTime: 5 * 60 * 1000,
		})
	}

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: プリフェッチ用のマウスイベント
		<div
			className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-4 relative"
			onMouseEnter={handlePrefetch}
		>
			{/* お気に入りボタン */}
			<button
				type="button"
				onClick={(e) => {
					e.preventDefault()
					onToggleFavorite(name)
				}}
				className="absolute top-3 right-3 text-2xl z-10 hover:scale-110 transition-transform"
				aria-label={isFav ? "お気に入りから削除" : "お気に入りに追加"}
			>
				{isFav ? "★" : "☆"}
			</button>

			<Link href={`/pokemon/${name}`}>
				<div className="flex flex-col items-center">
					<span className="text-gray-600 text-sm self-start">
						#{String(id).padStart(3, "0")}
					</span>
					<Image
						src={imageUrl}
						alt={name}
						width={120}
						height={120}
						className="mb-2"
						unoptimized
						priority={index !== undefined && index < 4}
					/>
					<p className="text-lg font-semibold capitalize text-gray-900">
						{name}
					</p>
				</div>
			</Link>
		</div>
	)
})
