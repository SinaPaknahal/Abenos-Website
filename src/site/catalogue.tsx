"use client";
import { createContext, useContext } from "react";
import { products, type Product } from "@/content/products";

export const CatalogueContext = createContext<Product[]>(products);
export const useCatalogue = () => useContext(CatalogueContext);
