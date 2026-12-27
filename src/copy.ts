// Everything a marketer would want to change lives here. A new hook is one entry in HOOKS.
export type Hook = { big: string; size?: number; small?: string; line: string; pills: [string, string] };

export const HOOKS: Record<string, Hook> = {
  clock: { big: "2:47", small: "AM", line: "Your ads are still running.", pills: ["Ads: on", "Bookings: 0"] },
  money: { big: "$640", size: 280, small: "/mo", line: "Your ads are wasting it.", pills: ["Ads: on", "You: asleep"] },
  junk: { big: "34", small: "sites", line: "showed your ads. Nobody booked.", pills: ["2,100 views", "Bookings: 0"] },
};

// Numbers are the ones in the demo account on get-ryze.ai (Velvet Studio, Google Ads audit).
export const PROMPT = "Give me a full audit of my Google Ads account";
export const ISSUES = [
  { label: "34 junk placements", amount: 412 },
  { label: "Ads on from 9pm to 7am", amount: 148 },
  { label: "Searches like “med spa jobs”", amount: 80 },
  { label: "Book Now counted twice", amount: 0 },
];
export const GRID_LINE = ["60 days.", "Not one booking after 9pm."];
export const PAYOFF = ["Now your ads sleep", "when your customers do."];
export const END = { name: "Ryze", line: "AI runs your ads.", url: "get-ryze.ai" };
export const CREDIT = "Spec video by Mike Dufour. Numbers from Ryze’s own demo.";
