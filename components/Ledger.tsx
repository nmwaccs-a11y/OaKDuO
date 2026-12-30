"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import styles from "./Ledger.module.css";

type Line = { id: string; who: string; item: number; count: number; value: number };

const START_STOCK = [
  { name: "Oak boards", have: 64, low: 30, full: 80 },
  { name: "Brass hinges", have: 48, low: 25, full: 60 },
  { name: "Door handles", have: 30, low: 12, full: 40 },
];
const ORDERS: Line[] = [
  { id: "1042", who: "Harbour Joinery", item: 0, count: 24, value: 1860 },
  { id: "1043", who: "Mill Lane School", item: 1, count: 30, value: 540 },
  { id: "1044", who: "Field & Son", item: 0, count: 16, value: 1240 },
  { id: "1045", who: "Northgate Homes", item: 2, count: 20, value: 980 },
];
const money = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

/** A number that runs to its new value. */
function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef({ value });
  useEffect(() => {
    const quick = !window.matchMedia(MOTION).matches;
    const tween = gsap.to(shown.current, {
      value,
      duration: quick ? 0 : 0.9,
      ease: "power3.out",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = money.format(shown.current.value);
      },
    });
    return () => {
      tween.kill();
    };
  }, [value]);
  return <span ref={ref}>{money.format(value)}</span>;
}

/** A small working ERP screen: ship an order and the shelf, the total and the warning all follow. */
export function Ledger() {
  const [stock, setStock] = useState(START_STOCK.map((s) => s.have));
  const [shipped, setShipped] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const open = ORDERS.filter((o) => !shipped.includes(o.id));
  const total = open.reduce((sum, o) => sum + o.value, 0);

  const ship = (o: Line) => {
    const left = stock[o.item] - o.count;
    setStock((s) => s.map((v, i) => (i === o.item ? v - o.count : v)));
    setShipped((s) => [...s, o.id]);
    const { name, low } = START_STOCK[o.item];
    setNote(`Order ${o.id} shipped. ${name}: ${left} left${left <= low ? ", running low" : ""}.`);
  };
  const refill = (i: number) => {
    setStock((s) => s.map((v, n) => (n === i ? START_STOCK[n].full : v)));
    setNote(`${START_STOCK[i].name} restocked to ${START_STOCK[i].full}.`);
  };
  const again = () => {
    setStock(START_STOCK.map((s) => s.have));
    setShipped([]);
    setNote("Back to the start of the day.");
  };

  return (
    <div className={styles.ledger} data-alone="" role="group" aria-label="Ledger, a working ERP concept with sample data">
      <div className={styles.head}>
        <strong>Ledger</strong>
        <span>Today, sample data</span>
      </div>
      <div className={styles.figure}>
        <p>To ship today</p>
        <b>
          <Count value={total} />
        </b>
        <p>
          {open.length === 0 ? "All done" : `${open.length} order${open.length === 1 ? "" : "s"} waiting`}
        </p>
      </div>
      <ul className={styles.orders}>
        {ORDERS.map((o) => {
          const done = shipped.includes(o.id);
          const short = !done && stock[o.item] < o.count;
          return (
            <li key={o.id} data-done={done}>
              <span>
                <b>{o.who}</b>
                <small>
                  {o.count} × {START_STOCK[o.item].name.toLowerCase()}
                </small>
              </span>
              <button type="button" onClick={() => ship(o)} disabled={done || short}>
                {done ? "Shipped" : short ? "No stock" : "Ship"}
                <span className="srOnly"> order {o.id}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.shelf}>
        {START_STOCK.map((s, i) => {
          const low = stock[i] <= s.low;
          return (
            <div key={s.name} data-low={low}>
              <span className={styles.name}>
                {s.name}
                <b>{stock[i]}</b>
              </span>
              <span className={styles.bar}>
                <i style={{ transform: `scaleX(${stock[i] / s.full})` }} />
              </span>
              {low ? (
                <button type="button" onClick={() => refill(i)}>
                  Running low. Restock<span className="srOnly"> {s.name.toLowerCase()}</span>
                </button>
              ) : (
                <small>In stock</small>
              )}
            </div>
          );
        })}
      </div>
      <p className={styles.note} role="status">
        {note || "Go on, ship an order."}
      </p>
      {shipped.length > 0 && (
        <button type="button" className={styles.again} onClick={again}>
          Start again
        </button>
      )}
    </div>
  );
}
