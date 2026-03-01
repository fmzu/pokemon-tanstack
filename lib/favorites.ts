const STORAGE_KEY = "pokemon-favorites"

/** お気に入り一覧を取得 */
export function getFavorites(): string[] {
	if (typeof window === "undefined") return []
	const stored = localStorage.getItem(STORAGE_KEY)
	return stored ? JSON.parse(stored) : []
}

/** お気に入りに追加 */
export function addFavorite(name: string): string[] {
	const favorites = getFavorites()
	if (!favorites.includes(name)) {
		favorites.push(name)
		localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
	}
	return favorites
}

/** お気に入りから削除 */
export function removeFavorite(name: string): string[] {
	const favorites = getFavorites().filter((f) => f !== name)
	localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
	return favorites
}

/** お気に入りかどうか判定 */
export function isFavorite(name: string): boolean {
	return getFavorites().includes(name)
}

/** お気に入りをトグル */
export function toggleFavorite(name: string): string[] {
	if (isFavorite(name)) {
		return removeFavorite(name)
	} else {
		return addFavorite(name)
	}
}
