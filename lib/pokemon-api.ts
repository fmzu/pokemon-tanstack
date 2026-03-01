import type { PokemonDetail, PokemonListResponse } from "./types"

const BASE_URL = "https://pokeapi.co/api/v2"
const PAGE_SIZE = 20

/** ポケモン一覧を取得（ページネーション対応） */
export async function fetchPokemonList(
	pageParam: number = 0,
): Promise<PokemonListResponse> {
	const res = await fetch(
		`${BASE_URL}/pokemon?offset=${pageParam}&limit=${PAGE_SIZE}`,
	)
	if (!res.ok) throw new Error("ポケモン一覧の取得に失敗しました")
	return res.json()
}

/** ポケモン詳細を取得 */
export async function fetchPokemonDetail(name: string): Promise<PokemonDetail> {
	const res = await fetch(`${BASE_URL}/pokemon/${name}`)
	if (!res.ok) throw new Error(`ポケモン「${name}」の取得に失敗しました`)
	return res.json()
}

/** URLからポケモンIDを抽出 */
export function extractIdFromUrl(url: string): number {
	const matches = url.match(/\/pokemon\/(\d+)\//)
	return matches ? parseInt(matches[1], 10) : 0
}

/** ポケモンの画像URLを生成 */
export function getPokemonImageUrl(id: number): string {
	return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

export { PAGE_SIZE }
