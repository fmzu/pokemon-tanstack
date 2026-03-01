"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getFavorites, toggleFavorite } from "@/lib/favorites"

/** お気に入り一覧を管理するカスタムフック */
export function useFavorites() {
	return useQuery({
		queryKey: ["favorites"],
		queryFn: getFavorites,
		// localStorageから取得するので常に最新
		staleTime: 0,
	})
}

/** お気に入りトグル（楽観的更新パターン） */
export function useToggleFavorite() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async (name: string) => {
			// localStorageへの書き込み（実際のAPIコールの代わり）
			return toggleFavorite(name)
		},
		// 楽観的更新: ミューテーション実行前にUIを即時更新
		onMutate: async (name: string) => {
			// 進行中のクエリをキャンセル（楽観的更新と衝突しないように）
			await queryClient.cancelQueries({ queryKey: ["favorites"] })

			// 現在のキャッシュデータを保存（ロールバック用）
			const previousFavorites = queryClient.getQueryData<string[]>([
				"favorites",
			])

			// キャッシュを楽観的に更新
			queryClient.setQueryData<string[]>(["favorites"], (old) => {
				if (!old) return [name]
				if (old.includes(name)) {
					return old.filter((f) => f !== name)
				}
				return [...old, name]
			})

			// コンテキストとして前の状態を返す（エラー時のロールバック用）
			return { previousFavorites }
		},
		// エラー時: 楽観的更新をロールバック
		onError: (_err, _name, context) => {
			if (context?.previousFavorites) {
				queryClient.setQueryData(["favorites"], context.previousFavorites)
			}
		},
		// 成功・失敗に関わらず、キャッシュを再検証
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["favorites"] })
		},
	})
}
