export interface Holding {
  id: string;
  accountId: string;
  symbol: string;
  quantity: number;
  avgCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  initialCapital: number;
  currentCash: number;
  createdAt: string;
  resetCount: number;
  holdings?: Holding[];
}

export interface Order {
  id: string;
  accountId: string;
  symbol: string;
  direction: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  quantity: number;
  price: number;
  status: string;
  filledAt: string | null;
  createdAt: string;
}
