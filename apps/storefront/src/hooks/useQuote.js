import { storeApi } from '../../../shared/services/storeApi.js';
import { useEffect, useState } from "react";
import { useShop } from "../context/ShopContext.jsx";
function useQuote() {
  const s = useShop(),
    [quote, setQuote] = useState(null),
    [err, setErr] = useState(''),
    [updating, setUpdating] = useState(true);
  useEffect(() => {
    let live = true;
    setUpdating(true);
    storeApi.quote({
      method: 'POST',
      body: {
        couponCode: s.coupon
      }
    }).then(q => {
      if (live) {
        setQuote(q);
        setErr('');
      }
    }).catch(e => {
      if (live) {
        setQuote(null);
        setErr(e.message);
      }
    }).finally(() => {
      if (live) setUpdating(false);
    });
    return () => {
      live = false;
    };
  }, [s.cart, s.coupon]);
  return {
    quote,
    err,
    updating
  };
}
export { useQuote };
