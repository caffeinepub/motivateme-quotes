import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Quote {
    id: bigint;
    createdAt: Time;
    likes: bigint;
    englishText: string;
    category: Category;
    hindiText: string;
}
export type Time = bigint;
export enum Category {
    happiness = "happiness",
    life = "life",
    love = "love",
    mindset = "mindset",
    strength = "strength",
    success = "success"
}
export enum LanguagePref {
    hindi = "hindi",
    both = "both",
    english = "english"
}
export interface backendInterface {
    addQuote(hindiText: string, englishText: string, category: Category): Promise<bigint>;
    getQuoteOfTheDay(): Promise<Quote>;
    getQuotes(categoryFilter: Category | null, languagePref: LanguagePref): Promise<Array<Quote>>;
    getTopQuotes(limit: bigint): Promise<Array<Quote>>;
    likeQuote(quoteId: bigint): Promise<void>;
    seedQuotes(): Promise<void>;
}
