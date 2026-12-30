import { createContext, useContext } from "react";
const ShopContext = createContext();
const useShop = () => useContext(ShopContext);
export { ShopContext, useShop };
