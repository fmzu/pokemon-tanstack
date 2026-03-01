"use client"

import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useEffect, useRef } from "react"
import PokemonCard from "@/components/pokemon-card"
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites"
import { fetchPokemonList, PAGE_SIZE } from "@/lib/pokemon-api"

export default function Home() {
	const observerRef = useRef<HTMLDivElement>(null)
	const { data: favorites = [] } = useFavorites()
	const toggleFavorite = useToggleFavorite()

	const handleToggleFavorite = useCallback(
		(name: string) => {
			toggleFavorite.mutate(name)
		},
		[toggleFavorite],
	)

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useInfiniteQuery({
		queryKey: ["pokemon-list"],
		queryFn: ({ pageParam }) => fetchPokemonList(pageParam),
		initialPageParam: 0,
		// 次のページのoffsetを計算
		getNextPageParam: (lastPage, _allPages, lastPageParam) => {
			if (!lastPage.next) return undefined
			return lastPageParam + PAGE_SIZE
		},
	})

	// Intersection Observerで無限スクロールを実装
	const handleObserver = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			const [entry] = entries
			if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
				fetchNextPage()
			}
		},
		[fetchNextPage, hasNextPage, isFetchingNextPage],
	)

	useEffect(() => {
		const element = observerRef.current
		if (!element) return

		const observer = new IntersectionObserver(handleObserver, {
			threshold: 0.1,
		})
		observer.observe(element)

		return () => observer.disconnect()
	}, [handleObserver])

	if (isLoading) {
		return (
			<div className="flex justify-center items-center min-h-[50vh]">
				<div className="text-xl text-gray-500 animate-pulse">
					ポケモンを読み込み中...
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
				</div>
			</div>
		)
	}

	const allPokemon = data?.pages.flatMap((page) => page.results) ?? []

	return (
		<div>
			<h1 className="text-3xl font-bold mb-6">ポケモン図鑑</h1>

			<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
				{allPokemon.map((pokemon, index) => (
					<PokemonCard
						key={pokemon.name}
						name={pokemon.name}
						url={pokemon.url}
						index={index}
						isFav={favorites.includes(pokemon.name)}
						onToggleFavorite={handleToggleFavorite}
					/>
				))}
			</div>

			{/* 無限スクロールのトリガー要素 */}
			<div ref={observerRef} className="flex justify-center py-8">
				{isFetchingNextPage && (
					<div className="text-gray-500 animate-pulse">もっと読み込み中...</div>
				)}
				{!hasNextPage && allPokemon.length > 0 && (
					<div className="text-gray-400">すべてのポケモンを表示しました</div>
				)}
			</div>
		</div>
	)
}
