"use client";
import { createContext, useContext } from "react";
import { categories, type Category } from "@/content/products";

export const TaxonomyContext = createContext<Category[]>(categories);
export const useTaxonomy = () => useContext(TaxonomyContext);
