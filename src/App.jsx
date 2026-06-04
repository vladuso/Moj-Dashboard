import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Home, TrendingUp, Rocket, Wallet, CreditCard, Plus, Trash2, Sun, Moon,
  Download, Settings, Target, AlertCircle, Info, ChevronRight, X,
  ArrowUpRight, ArrowDownRight, Sparkles, PieChart as PieIcon,
  BarChart3, Calendar, Percent, DollarSign, Activity, Shield, Zap,
  Edit3, Save, RefreshCw, ChevronDown, Eye, EyeOff,
  Calculator, Car, Building2, Store, Briefcase, Coins, Check,
  Receipt, Coffee, Utensils, ShoppingCart, Heart, Smartphone, Dumbbell,
  Pill, Bus, Gift, Package, PiggyBank, Landmark, Banknote, List,
  ChevronLeft, Repeat, TrendingDown
} from 'lucide-react';

// ============ UTILITIES ============
const formatEUR = (v, decimals = 0) => {
  if (v === null || v === undefined || isNaN(v)) return '€0';
  return new Intl.NumberFormat('sk-SK', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(v);
};

const formatPct = (v, decimals = 1) => {
  if (v === null || v === undefined || isNaN(v)) return '0%';
  return `${v >= 0 ? '' : ''}${v.toFixed(decimals)}%`;
};

const uid = () => Math.random().toString(36).slice(2, 11);

// ============ DEFAULT DATA ============
const DEFAULT_DATA = {
  properties: [
    {
      id: uid(),
      name: 'Byt Šípok (bývanie)',
      currentValue: 105000,
      purchasePrice: 90000,
      monthlyRent: 0,
      monthlyCosts: 240,
      annualGrowth: 3,
      mortgageBalance: 58326,
      mortgageRate: 2.29,
      monthlyPayment: 301
    },
    {
      id: uid(),
      name: 'Byt Luhy (otec)',
      currentValue: 60000,
      purchasePrice: 49000,
      monthlyRent: 0,
      monthlyCosts: 170,
      annualGrowth: 2.5,
      mortgageBalance: 41600,
      mortgageRate: 3.8,
      monthlyPayment: 200
    }
  ],
  etfs: [
    {
      id: uid(),
      name: 'FIRE portfólio',
      platform: 'Finax',
      currentValue: 7994,
      initialDeposit: 5000,
      monthlyDeposit: 100,
      expectedReturn: 7.5,
      ter: 1.0,
      reinvest: true
    },
    {
      id: uid(),
      name: 'Eliska (dieťa)',
      platform: 'Finax',
      currentValue: 1380,
      initialDeposit: 800,
      monthlyDeposit: 25,
      expectedReturn: 7,
      ter: 1.0,
      reinvest: true
    },
    {
      id: uid(),
      name: 'Zojka (dieťa)',
      platform: 'Finax',
      currentValue: 499,
      initialDeposit: 300,
      monthlyDeposit: 25,
      expectedReturn: 7,
      ter: 1.0,
      reinvest: true
    },
    {
      id: uid(),
      name: 'Akcie Finaxu',
      platform: 'Finax',
      currentValue: 999,
      initialDeposit: 999,
      monthlyDeposit: 0,
      expectedReturn: 8,
      ter: 0,
      reinvest: true
    }
  ],
  startups: [],
  cash: {
    emergency: 12972,
    savings: 0,
    free: 0
  },
  debts: [
    {
      id: uid(),
      bank: 'Byt – franšíza (hypo úver)',
      originalAmount: 10000,
      remainingDebt: 9849,
      rate: 3.5,
      monthlyPayment: 50,
      fixation: '2027-06',
      endDate: '2035-06'
    }
  ],
  settings: {
    inflationRate: 3,
    monthlyIncome: 2000,
    monthlyExpenses: 1935,
    monthlyExpensesCrisis: 1485,
    fiTarget: 500000,
    customGoal: 250000,
    taxRate: 19,
    incomingCash: 45000
  }
};

// ============ THEME ============
const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('inv-theme') || 'light';
    } catch { return 'light'; }
  });
  useEffect(() => {
    try { localStorage.setItem('inv-theme', theme); } catch {}
  }, [theme]);
  return [theme, setTheme];
};

// ============ STORAGE ============
const usePersistedData = () => {
  const [data, setData] = useState(() => {
    try {
      const stored = localStorage.getItem('inv-data-v2');
      if (stored) return { ...DEFAULT_DATA, ...JSON.parse(stored) };
    } catch {}
    return DEFAULT_DATA;
  });
  useEffect(() => {
    try { localStorage.setItem('inv-data-v2', JSON.stringify(data)); } catch {}
  }, [data]);
  return [data, setData];
};

// ============ EXPENSE TRACKER DATA ============
const EXP_CATEGORIES = [
  { id: 'housing', name: 'Bývanie', color: '#3b82f6', icon: Home },
  { id: 'food', name: 'Jedlo', color: '#f59e0b', icon: Utensils },
  { id: 'coffee', name: 'Káva', color: '#a16207', icon: Coffee },
  { id: 'groceries', name: 'Potraviny', color: '#10b981', icon: ShoppingCart },
  { id: 'transport', name: 'Doprava', color: '#8b5cf6', icon: Car },
  { id: 'health', name: 'Zdravie & šport', color: '#ec4899', icon: Dumbbell },
  { id: 'subscriptions', name: 'Predplatné', color: '#6366f1', icon: Smartphone },
  { id: 'investments', name: 'Investície', color: '#059669', icon: PiggyBank },
  { id: 'taxes', name: 'Odvody & dane', color: '#dc2626', icon: Landmark },
  { id: 'fun', name: 'Zábava', color: '#eab308', icon: Gift },
  { id: 'personal', name: 'Osobné', color: '#14b8a6', icon: Heart },
  { id: 'other', name: 'Iné', color: '#71717a', icon: Package }
];
const expCatById = (id) => EXP_CATEGORIES.find(c => c.id === id) || EXP_CATEGORIES[EXP_CATEGORIES.length - 1];

const DEFAULT_FIXED = [
  { id: uid(), name: 'Hypotéka', amount: 301.47, category: 'housing' },
  { id: uid(), name: 'Bytové Šípok + elektrika, plyn', amount: 240, category: 'housing' },
  { id: uid(), name: 'TV, internet, telefón, Netflix', amount: 63, category: 'subscriptions' },
  { id: uid(), name: 'Eliška Finax', amount: 25, category: 'investments' },
  { id: uid(), name: 'Poistka MetLife', amount: 35.62, category: 'health' },
  { id: uid(), name: 'Strihanie', amount: 20, category: 'personal' },
  { id: uid(), name: 'Posilka', amount: 25.66, category: 'health' },
  { id: uid(), name: 'Dôvera (poisťovňa)', amount: 121.92, category: 'health' },
  { id: uid(), name: 'Finax', amount: 100, category: 'investments' },
  { id: uid(), name: 'Spotify Simonka', amount: 5, category: 'subscriptions' },
  { id: uid(), name: 'Spoločná karta', amount: 250, category: 'other' },
  { id: uid(), name: 'Masáž', amount: 28, category: 'health' },
  { id: uid(), name: 'Sociálna poisťovňa', amount: 303.11, category: 'taxes' },
  { id: uid(), name: 'Zojka Finax', amount: 25, category: 'investments' },
  { id: uid(), name: 'Sauna', amount: 22, category: 'health' },
  { id: uid(), name: 'Byt Luhy Hypo', amount: 200, category: 'housing' },
  { id: uid(), name: 'Byt Luhy Bytové', amount: 170, category: 'housing' }
];

const QUICK_ADD = [
  { name: 'Káva', amount: 3.5, category: 'coffee', icon: Coffee },
  { name: 'Obed', amount: 8, category: 'food', icon: Utensils },
  { name: 'Raňajky', amount: 5, category: 'food', icon: Coffee },
  { name: 'Večera', amount: 12, category: 'food', icon: Utensils },
  { name: 'Potraviny', amount: 25, category: 'groceries', icon: ShoppingCart },
  { name: 'Benzín', amount: 50, category: 'transport', icon: Car },
  { name: 'MHD', amount: 1.5, category: 'transport', icon: Bus },
  { name: 'Lekáreň', amount: 15, category: 'health', icon: Pill }
];

const INCOME_COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6', '#6366f1', '#dc2626'];
const DEFAULT_INCOME = [
  { id: uid(), name: 'Živnosť (XY firma)', amount: 1500, color: '#10b981' },
  { id: uid(), name: 'Vedľajšia robota', amount: 300, color: '#3b82f6' },
  { id: uid(), name: 'Futbal', amount: 200, color: '#8b5cf6' }
];

const MONTHS_SK = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];
const DAYS_SK = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'];
const expMonthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const todayISO = () => new Date().toISOString().split('T')[0];

// Expense data persistence (localStorage)
const useExpenseData = () => {
  const [expData, setExpData] = useState(() => {
    try {
      const stored = localStorage.getItem('inv-expense-v1');
      if (stored) {
        const p = JSON.parse(stored);
        return {
          fixed: p.fixed || DEFAULT_FIXED,
          incomeSources: p.incomeSources || DEFAULT_INCOME,
          months: p.months || {},
          monthIncome: p.monthIncome || {}
        };
      }
    } catch {}
    return { fixed: DEFAULT_FIXED, incomeSources: DEFAULT_INCOME, months: {}, monthIncome: {} };
  });
  useEffect(() => {
    try { localStorage.setItem('inv-expense-v1', JSON.stringify(expData)); } catch {}
  }, [expData]);
  return [expData, setExpData];
};

// ============ CALCULATIONS ============
const calc = (data) => {
  const propertiesValue = data.properties.reduce((s, p) => s + (+p.currentValue || 0), 0);
  const propertiesCost = data.properties.reduce((s, p) => s + (+p.purchasePrice || 0), 0);
  const propertyMortgage = data.properties.reduce((s, p) => s + (+p.mortgageBalance || 0), 0);
  const propertyNetIncome = data.properties.reduce((s, p) =>
    s + ((+p.monthlyRent || 0) - (+p.monthlyCosts || 0) - (+p.monthlyPayment || 0)), 0);

  const etfValue = data.etfs.reduce((s, e) => s + (+e.currentValue || 0), 0);
  const etfDeposited = data.etfs.reduce((s, e) => s + (+e.initialDeposit || 0), 0);
  const etfMonthly = data.etfs.reduce((s, e) => s + (+e.monthlyDeposit || 0), 0);

  const startupsValue = data.startups.reduce((s, st) => s + (+st.currentValue || 0), 0);
  const startupsInvested = data.startups.reduce((s, st) => s + (+st.invested || 0), 0);
  const startupsExpected = data.startups.reduce((s, st) =>
    s + ((+st.currentValue || 0) * ((+st.successProb || 0) / 100)), 0);

  const cashTotal = (+data.cash.emergency || 0) + (+data.cash.savings || 0) + (+data.cash.free || 0);

  const totalAssets = propertiesValue + etfValue + startupsValue + cashTotal;
  const otherDebts = data.debts.reduce((s, d) => s + (+d.remainingDebt || 0), 0);
  const totalDebt = propertyMortgage + otherDebts;
  const netWorth = totalAssets - totalDebt;

  const otherDebtPayments = data.debts.reduce((s, d) => s + (+d.monthlyPayment || 0), 0);
  const monthlyCashflow = propertyNetIncome - otherDebtPayments - etfMonthly;
  const annualCashflow = monthlyCashflow * 12;

  // ROI calculations
  const totalInvested = propertiesCost + etfDeposited + startupsInvested;
  const totalCurrentInvestmentValue = propertiesValue + etfValue + startupsValue;
  const roi = totalInvested > 0
    ? ((totalCurrentInvestmentValue - totalInvested) / totalInvested) * 100
    : 0;

  // Property ROI
  const propertyROI = propertiesCost > 0
    ? ((propertiesValue - propertiesCost) / propertiesCost) * 100
    : 0;
  // ETF ROI
  const etfROI = etfDeposited > 0
    ? ((etfValue - etfDeposited) / etfDeposited) * 100
    : 0;
  // Startup ROI
  const startupROI = startupsInvested > 0
    ? ((startupsValue - startupsInvested) / startupsInvested) * 100
    : 0;

  // Ratios
  const leverageRatio = totalAssets > 0 ? (totalDebt / totalAssets) * 100 : 0;
  const debtToAssets = totalAssets > 0 ? totalDebt / totalAssets : 0;

  // Real return (after inflation)
  const nominalReturn = totalInvested > 0
    ? ((totalCurrentInvestmentValue / totalInvested) - 1) * 100
    : 0;
  const realReturn = ((1 + nominalReturn / 100) / (1 + data.settings.inflationRate / 100) - 1) * 100;

  // Emergency fund coverage (months)
  const emergencyMonths = data.settings.monthlyExpenses > 0
    ? data.cash.emergency / data.settings.monthlyExpenses
    : 0;

  // Diversification score (Herfindahl-Hirschman based, 0-100)
  const shares = [
    propertiesValue / Math.max(totalAssets, 1),
    etfValue / Math.max(totalAssets, 1),
    startupsValue / Math.max(totalAssets, 1),
    cashTotal / Math.max(totalAssets, 1)
  ];
  const hhi = shares.reduce((s, x) => s + x * x, 0);
  const diversification = totalAssets > 0 ? Math.max(0, Math.min(100, (1 - hhi) / 0.75 * 100)) : 0;

  // Risk score (weighted, 0-100)
  const riskWeight =
    (propertiesValue * 30 + etfValue * 50 + startupsValue * 95 + cashTotal * 5) /
    Math.max(totalAssets, 1);

  return {
    propertiesValue, propertiesCost, propertyMortgage, propertyNetIncome,
    etfValue, etfDeposited, etfMonthly,
    startupsValue, startupsInvested, startupsExpected,
    cashTotal,
    totalAssets, totalDebt, netWorth,
    monthlyCashflow, annualCashflow,
    roi, propertyROI, etfROI, startupROI,
    leverageRatio, debtToAssets,
    realReturn, nominalReturn,
    emergencyMonths,
    diversification,
    riskScore: riskWeight,
    otherDebts,
    otherDebtPayments
  };
};

// Real net worth history - reads stored monthly snapshots from localStorage
const loadNetWorthHistory = () => {
  try {
    const stored = localStorage.getItem('inv-networth-history');
    if (stored) return JSON.parse(stored);
  } catch {}
  return [];
};

// Save a snapshot for the current month (overwrites same-month entry)
const saveNetWorthSnapshot = (netWorth, assets, debt) => {
  try {
    const history = loadNetWorthHistory();
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const label = `${['Jan','Feb','Mar','Apr','Máj','Jún','Júl','Aug','Sep','Okt','Nov','Dec'][now.getMonth()]} ${String(now.getFullYear()).slice(2)}`;
    const idx = history.findIndex(h => h.key === key);
    const entry = { key, label, netWorth: Math.round(netWorth), assets: Math.round(assets), debt: Math.round(debt) };
    if (idx >= 0) history[idx] = entry;
    else history.push(entry);
    history.sort((a, b) => a.key.localeCompare(b.key));
    const trimmed = history.slice(-24); // keep last 24 months
    localStorage.setItem('inv-networth-history', JSON.stringify(trimmed));
    return trimmed;
  } catch { return []; }
};

// FI number (25x annual expenses) - the target, no year prediction
const fiNumber = (data) => (data.settings.monthlyExpenses || 0) * 12 * 25;

// ============ INVESTMENT CALCULATOR ============
const CALC_PRESETS = {
  garage: {
    id: 'garage',
    label: 'Garáž',
    icon: Car,
    color: '#6366f1',
    desc: 'Hromadná, radová alebo samostatná garáž na prenájom',
    defaults: {
      price: 27000,
      monthlyRent: 100,
      monthlyCosts: 8,
      annualGrowth: 2.5,
      financing: 'cash',
      downPayment: 27000,
      loanRate: 5.5,
      loanYears: 15,
      vacancyRate: 5,
      taxRate: 19,
      sellAfterYears: 10
    }
  },
  apartment: {
    id: 'apartment',
    label: 'Byt na prenájom',
    icon: Building2,
    color: '#3b82f6',
    desc: 'Klasický byt 2-3 izbový',
    defaults: {
      price: 180000,
      monthlyRent: 750,
      monthlyCosts: 180,
      annualGrowth: 4,
      financing: 'mortgage',
      downPayment: 36000,
      loanRate: 4.2,
      loanYears: 30,
      vacancyRate: 8,
      taxRate: 19,
      sellAfterYears: 15
    }
  },
  parking: {
    id: 'parking',
    label: 'Parkovacie miesto',
    icon: Car,
    color: '#8b5cf6',
    desc: 'Parkovacie miesto v centre alebo pri obchode',
    defaults: {
      price: 12000,
      monthlyRent: 65,
      monthlyCosts: 5,
      annualGrowth: 3,
      financing: 'cash',
      downPayment: 12000,
      loanRate: 5.5,
      loanYears: 10,
      vacancyRate: 5,
      taxRate: 19,
      sellAfterYears: 10
    }
  },
  commercial: {
    id: 'commercial',
    label: 'Komerčný priestor',
    icon: Store,
    color: '#f59e0b',
    desc: 'Obchodný priestor alebo kancelária',
    defaults: {
      price: 90000,
      monthlyRent: 600,
      monthlyCosts: 80,
      annualGrowth: 3,
      financing: 'mortgage',
      downPayment: 27000,
      loanRate: 4.8,
      loanYears: 20,
      vacancyRate: 10,
      taxRate: 19,
      sellAfterYears: 10
    }
  },
  land: {
    id: 'land',
    label: 'Pozemok',
    icon: Briefcase,
    color: '#10b981',
    desc: 'Stavebný alebo investičný pozemok',
    defaults: {
      price: 35000,
      monthlyRent: 0,
      monthlyCosts: 15,
      annualGrowth: 5,
      financing: 'cash',
      downPayment: 35000,
      loanRate: 6,
      loanYears: 15,
      vacancyRate: 0,
      taxRate: 19,
      sellAfterYears: 10
    }
  },
  custom: {
    id: 'custom',
    label: 'Vlastné',
    icon: Coins,
    color: '#71717a',
    desc: 'Definuj si vlastnú investíciu',
    defaults: {
      price: 50000,
      monthlyRent: 250,
      monthlyCosts: 30,
      annualGrowth: 3,
      financing: 'cash',
      downPayment: 50000,
      loanRate: 5,
      loanYears: 15,
      vacancyRate: 5,
      taxRate: 19,
      sellAfterYears: 10
    }
  }
};

// Compute investment metrics
const calcInvestment = (p) => {
  const price = +p.price || 0;
  const monthlyRent = +p.monthlyRent || 0;
  const monthlyCosts = +p.monthlyCosts || 0;
  const annualGrowth = +p.annualGrowth || 0;
  const vacancy = (+p.vacancyRate || 0) / 100;
  const taxRate = (+p.taxRate || 0) / 100;
  const sellYears = +p.sellAfterYears || 10;

  // Effective rent (after vacancy)
  const effectiveMonthlyRent = monthlyRent * (1 - vacancy);
  const grossYieldAnnual = price > 0 ? (monthlyRent * 12 / price) * 100 : 0;
  const netYieldAnnual = price > 0 ? ((effectiveMonthlyRent - monthlyCosts) * 12 / price) * 100 : 0;

  // Financing
  const isMortgage = p.financing === 'mortgage';
  const downPayment = isMortgage ? Math.min(+p.downPayment || 0, price) : price;
  const loanAmount = isMortgage ? Math.max(0, price - downPayment) : 0;
  const loanRate = (+p.loanRate || 0) / 100;
  const loanMonths = (+p.loanYears || 0) * 12;

  // Monthly mortgage payment (annuity)
  let monthlyMortgage = 0;
  if (loanAmount > 0 && loanMonths > 0) {
    const mRate = loanRate / 12;
    if (mRate > 0) {
      monthlyMortgage = loanAmount * (mRate * Math.pow(1 + mRate, loanMonths)) / (Math.pow(1 + mRate, loanMonths) - 1);
    } else {
      monthlyMortgage = loanAmount / loanMonths;
    }
  }

  // Monthly cashflow
  const monthlyNet = effectiveMonthlyRent - monthlyCosts - monthlyMortgage;
  const annualNet = monthlyNet * 12;

  // Cash-on-cash return (return on actual cash invested)
  const cashInvested = downPayment;
  const cashOnCash = cashInvested > 0 ? (annualNet / cashInvested) * 100 : 0;

  // Payback period (in years, from cashflow only, ignoring appreciation)
  const paybackYears = monthlyNet > 0 ? cashInvested / (monthlyNet * 12) : null;

  // Year-by-year projection
  const years = Math.max(20, sellYears);
  const series = [];
  let propertyValue = price;
  let loanBalance = loanAmount;
  let cumCashflow = 0;
  let cumCashflowAfterTax = 0;

  for (let y = 0; y <= years; y++) {
    if (y > 0) {
      propertyValue *= (1 + annualGrowth / 100);
      // Loan amortization for 1 year
      if (loanBalance > 0 && monthlyMortgage > 0) {
        for (let m = 0; m < 12; m++) {
          const interest = loanBalance * (loanRate / 12);
          const principal = Math.max(0, monthlyMortgage - interest);
          loanBalance = Math.max(0, loanBalance - principal);
          if (loanBalance === 0) break;
        }
      }
      // Cashflow (simplified: net cashflow per year, with vacancy)
      const yearlyNet = (effectiveMonthlyRent - monthlyCosts) * 12 - (loanBalance > 0 || y * 12 <= loanMonths ? monthlyMortgage * 12 : 0);
      cumCashflow += yearlyNet;
      // Tax on rental income (very simplified - tax on positive net)
      const taxableIncome = Math.max(0, (effectiveMonthlyRent - monthlyCosts) * 12);
      const tax = taxableIncome * taxRate;
      cumCashflowAfterTax += yearlyNet - tax;
    }
    const equity = propertyValue - loanBalance;
    series.push({
      year: y,
      propertyValue: Math.round(propertyValue),
      loanBalance: Math.round(loanBalance),
      equity: Math.round(equity),
      cumCashflow: Math.round(cumCashflow),
      totalReturn: Math.round(equity + cumCashflow - cashInvested)
    });
  }

  // Total return after sellYears
  const exitPoint = series[sellYears] || series[series.length - 1];
  const finalEquity = exitPoint.equity;
  const finalCumCashflow = exitPoint.cumCashflow;
  const totalProfit = finalEquity + finalCumCashflow - cashInvested;

  // Capital gains tax (on appreciation, simplified)
  const appreciation = exitPoint.propertyValue - price;
  const capGainsTax = Math.max(0, appreciation) * taxRate * 0.5; // approximation
  const totalProfitAfterTax = totalProfit - capGainsTax;

  // IRR approximation (simplified - using total return)
  const totalRoi = cashInvested > 0 ? (totalProfit / cashInvested) * 100 : 0;
  const annualizedReturn = sellYears > 0 && cashInvested > 0
    ? (Math.pow((finalEquity + finalCumCashflow) / cashInvested, 1 / sellYears) - 1) * 100
    : 0;

  // Score (0-100) — simple heuristic
  let score = 50;
  if (cashOnCash > 8) score += 15;
  else if (cashOnCash > 5) score += 10;
  else if (cashOnCash > 3) score += 5;
  else if (cashOnCash < 0) score -= 20;
  if (annualizedReturn > 10) score += 15;
  else if (annualizedReturn > 7) score += 10;
  else if (annualizedReturn > 4) score += 5;
  if (paybackYears !== null && paybackYears < 10) score += 10;
  else if (paybackYears !== null && paybackYears < 15) score += 5;
  if (monthlyNet < 0) score -= 15;
  if (grossYieldAnnual > 7) score += 5;
  score = Math.max(0, Math.min(100, score));

  return {
    price, downPayment, loanAmount, cashInvested,
    monthlyMortgage, monthlyNet, annualNet,
    effectiveMonthlyRent,
    grossYieldAnnual, netYieldAnnual, cashOnCash,
    paybackYears, totalProfit, totalProfitAfterTax,
    totalRoi, annualizedReturn,
    finalEquity, finalCumCashflow, appreciation, capGainsTax,
    series, score
  };
};

// ============ UI PRIMITIVES ============
const Card = ({ children, className = '', ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className={`rounded-3xl bg-white/80 dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-800/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_8px_32px_rgba(0,0,0,0.4)] ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const variants = {
    primary: 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100',
    secondary: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700',
    ghost: 'bg-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800',
    danger: 'bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20',
    accent: 'bg-blue-500 text-white hover:bg-blue-600'
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm'
  };
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

const Input = ({ label, type = 'text', value, onChange, placeholder, prefix, suffix, hint, error }) => (
  <div className="w-full">
    {label && (
      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
        {label}
      </label>
    )}
    <div className={`relative flex items-center rounded-xl border ${error ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} bg-zinc-50/50 dark:bg-zinc-900/50 focus-within:border-zinc-400 dark:focus-within:border-zinc-600 focus-within:bg-white dark:focus-within:bg-zinc-900 transition-colors`}>
      {prefix && (
        <span className="pl-3 text-zinc-400 dark:text-zinc-500 text-sm">{prefix}</span>
      )}
      <input
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-transparent px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none"
      />
      {suffix && (
        <span className="pr-3 text-zinc-400 dark:text-zinc-500 text-sm">{suffix}</span>
      )}
    </div>
    {hint && <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-500">{hint}</p>}
    {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
  </div>
);

const HoverTooltip = ({ children, content }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-flex items-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 whitespace-nowrap rounded-lg bg-zinc-900 dark:bg-zinc-100 px-2.5 py-1.5 text-[11px] font-medium text-white dark:text-zinc-900 shadow-lg max-w-xs whitespace-normal text-center"
            style={{ minWidth: '120px' }}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const InfoIcon = ({ tip }) => (
  <HoverTooltip content={tip}>
    <Info className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 cursor-help" />
  </HoverTooltip>
);

// ============ KPI CARD ============
const KpiCard = ({ icon: Icon, label, value, change, accent = 'zinc', tip, delay = 0, hidden, onToggleHidden }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const targetRef = useRef(0);
  useEffect(() => {
    if (typeof value !== 'number') { setDisplayValue(value); return; }
    targetRef.current = value;
    const start = displayValue || 0;
    const duration = 800;
    const startTime = Date.now();
    let raf;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(start + (targetRef.current - start) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line
  }, [value]);

  const accents = {
    zinc: 'text-zinc-900 dark:text-white',
    green: 'text-emerald-600 dark:text-emerald-400',
    red: 'text-red-600 dark:text-red-400',
    blue: 'text-blue-600 dark:text-blue-400',
    amber: 'text-amber-600 dark:text-amber-400',
    purple: 'text-purple-600 dark:text-purple-400'
  };

  const iconBg = {
    zinc: 'bg-zinc-100 dark:bg-zinc-800',
    green: 'bg-emerald-500/10',
    red: 'bg-red-500/10',
    blue: 'bg-blue-500/10',
    amber: 'bg-amber-500/10',
    purple: 'bg-purple-500/10'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      className="relative rounded-3xl bg-white/80 dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-800/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_8px_32px_rgba(0,0,0,0.4)] p-5 transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,0.06),0_16px_48px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-2xl ${iconBg[accent]} flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${accents[accent]}`} />
        </div>
        <div className="flex items-center gap-1">
          {tip && <InfoIcon tip={tip} />}
          {onToggleHidden && (
            <button onClick={onToggleHidden} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
              {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500 tracking-tight">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className={`text-2xl font-semibold tracking-tight ${accents[accent]}`}>
          {hidden ? '••••••' : (
            typeof displayValue === 'number'
              ? (label.includes('%') || label.includes('CAGR') || label.includes('ROI') || label.includes('Leverage') || label.includes('Diverz') || label.includes('Riziko')
                ? formatPct(displayValue)
                : formatEUR(displayValue))
              : displayValue
          )}
        </span>
      </div>
      {change !== undefined && change !== null && !hidden && (
        <div className="mt-2 flex items-center gap-1">
          {change >= 0 ? (
            <ArrowUpRight className="w-3 h-3 text-emerald-500" />
          ) : (
            <ArrowDownRight className="w-3 h-3 text-red-500" />
          )}
          <span className={`text-[11px] font-medium ${change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}%
          </span>
          <span className="text-[11px] text-zinc-400">za 12m</span>
        </div>
      )}
    </motion.div>
  );
};

// ============ ASSET ITEM CARDS ============
const PropertyCard = ({ item, onChange, onDelete }) => {
  const monthlyNet = ((+item.monthlyRent || 0) - (+item.monthlyCosts || 0) - (+item.monthlyPayment || 0));
  const equity = (+item.currentValue || 0) - (+item.mortgageBalance || 0);
  const yieldPct = item.currentValue > 0 ? ((monthlyNet * 12) / item.currentValue) * 100 : 0;
  const appreciation = item.purchasePrice > 0 ? ((item.currentValue - item.purchasePrice) / item.purchasePrice) * 100 : 0;

  const update = (k, v) => onChange({ ...item, [k]: v });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-zinc-900/40 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <input
          value={item.name}
          onChange={(e) => update('name', e.target.value)}
          className="text-base font-semibold bg-transparent text-zinc-900 dark:text-white focus:outline-none w-full"
          placeholder="Názov nehnuteľnosti"
        />
        <button onClick={onDelete} className="ml-2 p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Input label="Aktuálna hodnota" type="number" value={item.currentValue} onChange={(e) => update('currentValue', +e.target.value)} suffix="€" />
        <Input label="Kúpna cena" type="number" value={item.purchasePrice} onChange={(e) => update('purchasePrice', +e.target.value)} suffix="€" />
        <Input label="Mesačný nájom" type="number" value={item.monthlyRent} onChange={(e) => update('monthlyRent', +e.target.value)} suffix="€" />
        <Input label="Mesačné náklady" type="number" value={item.monthlyCosts} onChange={(e) => update('monthlyCosts', +e.target.value)} suffix="€" />
        <Input label="Ročný rast" type="number" value={item.annualGrowth} onChange={(e) => update('annualGrowth', +e.target.value)} suffix="%" />
        <Input label="Zostatok hypotéky" type="number" value={item.mortgageBalance} onChange={(e) => update('mortgageBalance', +e.target.value)} suffix="€" />
        <Input label="Úrok hypotéky" type="number" value={item.mortgageRate} onChange={(e) => update('mortgageRate', +e.target.value)} suffix="%" />
        <Input label="Mesačná splátka" type="number" value={item.monthlyPayment} onChange={(e) => update('monthlyPayment', +e.target.value)} suffix="€" />
      </div>

      <div className="grid grid-cols-4 gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Equity</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{formatEUR(equity)}</p>
        </div>
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Cashflow/mes</p>
          <p className={`text-sm font-semibold ${monthlyNet >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatEUR(monthlyNet)}</p>
        </div>
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Yield</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{formatPct(yieldPct)}</p>
        </div>
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Zhodnotenie</p>
          <p className={`text-sm font-semibold ${appreciation >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatPct(appreciation)}</p>
        </div>
      </div>
    </motion.div>
  );
};

const EtfCard = ({ item, onChange, onDelete }) => {
  const update = (k, v) => onChange({ ...item, [k]: v });
  const profit = (+item.currentValue || 0) - (+item.initialDeposit || 0);
  const roiPct = item.initialDeposit > 0 ? (profit / item.initialDeposit) * 100 : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-zinc-900/40 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex-1 min-w-0">
          <input
            value={item.name}
            onChange={(e) => update('name', e.target.value)}
            className="text-base font-semibold bg-transparent text-zinc-900 dark:text-white focus:outline-none w-full"
            placeholder="Názov ETF"
          />
          <input
            value={item.platform}
            onChange={(e) => update('platform', e.target.value)}
            className="text-xs text-zinc-500 dark:text-zinc-400 bg-transparent focus:outline-none w-full"
            placeholder="Platforma"
          />
        </div>
        <button onClick={onDelete} className="ml-2 p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Input label="Aktuálna hodnota" type="number" value={item.currentValue} onChange={(e) => update('currentValue', +e.target.value)} suffix="€" />
        <Input label="Počiatočný vklad" type="number" value={item.initialDeposit} onChange={(e) => update('initialDeposit', +e.target.value)} suffix="€" />
        <Input label="Mesačný vklad" type="number" value={item.monthlyDeposit} onChange={(e) => update('monthlyDeposit', +e.target.value)} suffix="€" />
        <Input label="Očakávaný výnos" type="number" value={item.expectedReturn} onChange={(e) => update('expectedReturn', +e.target.value)} suffix="%" />
        <Input label="TER poplatok" type="number" value={item.ter} onChange={(e) => update('ter', +e.target.value)} suffix="%" />
        <label className="flex items-center justify-between rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50 px-3 py-2.5 border border-zinc-200 dark:border-zinc-800">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Reinvestovanie</span>
          <button
            onClick={() => update('reinvest', !item.reinvest)}
            className={`w-9 h-5 rounded-full transition-colors relative ${item.reinvest ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}
          >
            <motion.div
              animate={{ x: item.reinvest ? 16 : 2 }}
              className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow"
            />
          </button>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Zisk</p>
          <p className={`text-sm font-semibold ${profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatEUR(profit)}</p>
        </div>
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">ROI</p>
          <p className={`text-sm font-semibold ${roiPct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatPct(roiPct)}</p>
        </div>
      </div>
    </motion.div>
  );
};

const StartupCard = ({ item, onChange, onDelete }) => {
  const update = (k, v) => onChange({ ...item, [k]: v });
  const multiplier = item.invested > 0 ? item.currentValue / item.invested : 0;
  const expectedValue = item.currentValue * (item.successProb / 100);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-zinc-900/40 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <input
          value={item.name}
          onChange={(e) => update('name', e.target.value)}
          className="text-base font-semibold bg-transparent text-zinc-900 dark:text-white focus:outline-none w-full"
          placeholder="Názov startupu"
        />
        <button onClick={onDelete} className="ml-2 p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Input label="Investovaná suma" type="number" value={item.invested} onChange={(e) => update('invested', +e.target.value)} suffix="€" />
        <Input label="Dátum investície" type="date" value={item.investmentDate} onChange={(e) => update('investmentDate', e.target.value)} />
        <Input label="Valuácia pri vstupe" type="number" value={item.entryValuation} onChange={(e) => update('entryValuation', +e.target.value)} suffix="€" />
        <Input label="Aktuálna hodnota" type="number" value={item.currentValue} onChange={(e) => update('currentValue', +e.target.value)} suffix="€" />
        <Input label="Pravdepodobnosť úspechu" type="number" value={item.successProb} onChange={(e) => update('successProb', +e.target.value)} suffix="%" />
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Riziko: <span className="text-zinc-900 dark:text-white font-semibold">{item.risk}/10</span>
          </label>
          <input
            type="range"
            min="1" max="10"
            value={item.risk}
            onChange={(e) => update('risk', +e.target.value)}
            className="w-full accent-zinc-900 dark:accent-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Multiplier</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{multiplier.toFixed(2)}x</p>
        </div>
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Vážená hodnota</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{formatEUR(expectedValue)}</p>
        </div>
      </div>
    </motion.div>
  );
};

const DebtCard = ({ item, onChange, onDelete }) => {
  const update = (k, v) => onChange({ ...item, [k]: v });
  const repaid = (+item.originalAmount || 0) - (+item.remainingDebt || 0);
  const progress = item.originalAmount > 0 ? (repaid / item.originalAmount) * 100 : 0;
  const monthlyInterest = (+item.remainingDebt || 0) * (+item.rate || 0) / 100 / 12;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-zinc-900/40 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <input
          value={item.bank}
          onChange={(e) => update('bank', e.target.value)}
          className="text-base font-semibold bg-transparent text-zinc-900 dark:text-white focus:outline-none w-full"
          placeholder="Názov banky"
        />
        <button onClick={onDelete} className="ml-2 p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-zinc-500">Splatené {progress.toFixed(0)}%</span>
          <span className="text-zinc-700 dark:text-zinc-300 font-medium">{formatEUR(repaid)} z {formatEUR(item.originalAmount)}</span>
        </div>
        <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Input label="Pôvodná výška" type="number" value={item.originalAmount} onChange={(e) => update('originalAmount', +e.target.value)} suffix="€" />
        <Input label="Zostávajúci dlh" type="number" value={item.remainingDebt} onChange={(e) => update('remainingDebt', +e.target.value)} suffix="€" />
        <Input label="Úrok" type="number" value={item.rate} onChange={(e) => update('rate', +e.target.value)} suffix="%" />
        <Input label="Mesačná splátka" type="number" value={item.monthlyPayment} onChange={(e) => update('monthlyPayment', +e.target.value)} suffix="€" />
        <Input label="Fixácia do" type="month" value={item.fixation} onChange={(e) => update('fixation', e.target.value)} />
        <Input label="Dátum konca" type="month" value={item.endDate} onChange={(e) => update('endDate', e.target.value)} />
      </div>

      <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Mesačný úrok</p>
          <p className="text-sm font-semibold text-red-500">{formatEUR(monthlyInterest)}</p>
        </div>
      </div>
    </motion.div>
  );
};

// ============ ONBOARDING ============
const Onboarding = ({ onClose, theme }) => {
  const [step, setStep] = useState(0);
  const steps = [
    {
      icon: Sparkles,
      title: 'Vitajte v investičnom dashboarde',
      desc: 'Sledujte celé svoje portfólio, dlhy a finančnú nezávislosť na jednom mieste. Všetky výpočty prebiehajú lokálne a v reálnom čase.'
    },
    {
      icon: Home,
      title: 'Pridajte svoje aktíva',
      desc: 'Nehnuteľnosti, ETF, startupy a hotovosť. Stačí vyplniť polia – výpočty sa aktualizujú okamžite počas písania.'
    },
    {
      icon: CreditCard,
      title: 'Evidujte dlhy',
      desc: 'Hypotéky aj spotrebné úvery. Systém spočíta čistú hodnotu majetku, leverage ratio a vplyv úrokov.'
    },
    {
      icon: Calculator,
      title: 'Vyklikaj si investíciu',
      desc: 'V Kalkulátore si vyberieš typ (garáž, byt, parkovisko, pozemok…), nastavíš slidermi cenu a prenájom a okamžite uvidíš, či sa to oplatí.'
    },
    {
      icon: Receipt,
      title: 'Sleduj výdavky a príjmy',
      desc: 'V záložkách Výdavky a Príjmy si trackuješ kávu, obed aj fixné platby — mesiac po mesiaci. Príjmy si rozdelíš podľa zdrojov (živnosť, futbal…).'
    }
  ];
  const s = steps[step];
  const Icon = s.icon;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 shadow-2xl"
      >
        <div className="w-12 h-12 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center mb-5">
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">{s.title}</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{s.desc}</p>

        <div className="flex items-center gap-2 mt-6">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-zinc-900 dark:bg-white' : 'bg-zinc-200 dark:bg-zinc-800'}`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between mt-6">
          <Button variant="ghost" onClick={onClose}>Preskočiť</Button>
          <Button onClick={() => step < steps.length - 1 ? setStep(step + 1) : onClose()}>
            {step < steps.length - 1 ? 'Ďalej' : 'Začať'}
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============ CHART TOOLTIPS ============
const ChartTooltip = ({ active, payload, label, valueFormatter = formatEUR }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 shadow-lg">
      <p className="text-[11px] font-medium text-zinc-500 mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-zinc-600 dark:text-zinc-400">{p.name}:</span>
          <span className="font-semibold text-zinc-900 dark:text-white">{valueFormatter(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

// ============ EXPENSE: format helper (2 decimals) ============
const formatEUR2 = (v) => {
  if (v === null || v === undefined || isNaN(v)) return '€0,00';
  return new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
};

// ============ EXPENSE: Add modal ============
const AddExpenseModal = ({ onClose, onAdd, defaultDate }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(defaultDate || todayISO());
  const [error, setError] = useState('');
  const submit = () => {
    if (!amount || +amount <= 0) { setError('Zadaj platnú sumu'); return; }
    onAdd({ id: uid(), name: name.trim() || expCatById(category).name, amount: +amount, category, date });
    onClose();
  };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }} onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold tracking-tight">Pridať výdavok</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"><X className="w-4 h-4" /></button>
        </div>
        <div className="mb-4">
          <div className="flex items-center justify-center gap-1 py-4">
            <input type="number" inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }}
              placeholder="0" autoFocus
              className="text-4xl font-semibold tracking-tight bg-transparent text-center w-40 focus:outline-none text-zinc-900 dark:text-white placeholder:text-zinc-300 dark:placeholder:text-zinc-700" />
            <span className="text-3xl font-semibold text-zinc-400">€</span>
          </div>
          {error && <p className="text-center text-xs text-red-500">{error}</p>}
        </div>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Popis (voliteľné)"
          className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 mb-4" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 mb-4" />
        <p className="text-xs font-medium text-zinc-500 mb-2">Kategória</p>
        <div className="grid grid-cols-4 gap-2 mb-6">
          {EXP_CATEGORIES.map(c => {
            const Icon = c.icon; const active = category === c.id;
            return (
              <button key={c.id} onClick={() => setCategory(c.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${active ? 'border-transparent' : 'border-zinc-200 dark:border-zinc-800'}`}
                style={active ? { background: `${c.color}20`, borderColor: c.color } : {}}>
                <Icon className="w-4 h-4" style={{ color: c.color }} />
                <span className="text-[9px] text-zinc-600 dark:text-zinc-400 leading-tight text-center">{c.name}</span>
              </button>
            );
          })}
        </div>
        <Button onClick={submit} className="w-full" size="lg"><Check className="w-4 h-4" />Uložiť výdavok</Button>
      </motion.div>
    </motion.div>
  );
};

// ============ EXPENSE: Fixed editor row ============
const FixedEditor = ({ item, onChange, onDelete }) => {
  const cat = expCatById(item.category); const Icon = cat.icon;
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 border border-zinc-200/60 dark:border-zinc-800/60">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${cat.color}20` }}>
        <Icon className="w-4 h-4" style={{ color: cat.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <input value={item.name} onChange={(e) => onChange({ ...item, name: e.target.value })}
          className="text-sm font-medium bg-transparent focus:outline-none w-full text-zinc-900 dark:text-white" />
        <select value={item.category} onChange={(e) => onChange({ ...item, category: e.target.value })}
          className="text-[11px] text-zinc-500 bg-transparent focus:outline-none -ml-0.5">
          {EXP_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <input type="number" value={item.amount} onChange={(e) => onChange({ ...item, amount: +e.target.value })}
          className="w-20 text-right text-sm font-semibold bg-transparent focus:outline-none text-zinc-900 dark:text-white" />
        <span className="text-sm text-zinc-400">€</span>
      </div>
      <button onClick={onDelete} className="p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors flex-shrink-0">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};

// ============ EXPENSE: Income editor row ============
const IncomeEditor = ({ item, onChange, onDelete }) => (
  <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 border border-zinc-200/60 dark:border-zinc-800/60">
    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${item.color}20` }}>
      <Banknote className="w-4 h-4" style={{ color: item.color }} />
    </div>
    <div className="flex-1 min-w-0">
      <input value={item.name} onChange={(e) => onChange({ ...item, name: e.target.value })}
        className="text-sm font-medium bg-transparent focus:outline-none w-full text-zinc-900 dark:text-white" placeholder="Názov zdroja" />
      <div className="flex items-center gap-1.5 mt-0.5">
        {INCOME_COLORS.map(c => (
          <button key={c} onClick={() => onChange({ ...item, color: c })}
            className={`w-3 h-3 rounded-full transition-transform ${item.color === c ? 'ring-2 ring-offset-1 ring-zinc-400 dark:ring-offset-zinc-900 scale-110' : ''}`}
            style={{ background: c }} />
        ))}
      </div>
    </div>
    <div className="flex items-center gap-1">
      <input type="number" value={item.amount} onChange={(e) => onChange({ ...item, amount: +e.target.value })}
        className="w-20 text-right text-sm font-semibold bg-transparent focus:outline-none text-emerald-600 dark:text-emerald-400" />
      <span className="text-sm text-zinc-400">€</span>
    </div>
    <button onClick={onDelete} className="p-1.5 rounded-full hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors flex-shrink-0">
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  </motion.div>
);

// ============ MAIN APP ============
export default function App() {
  const [theme, setTheme] = useTheme();
  const [data, setData] = usePersistedData();
  const [activeTab, setActiveTab] = useState('overview');
  const [activeAssetTab, setActiveAssetTab] = useState('properties');
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return !localStorage.getItem('inv-onboarded'); } catch { return true; }
  });
  const [hideValues, setHideValues] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [calcPreset, setCalcPreset] = useState('garage');
  const [calcParams, setCalcParams] = useState(CALC_PRESETS.garage.defaults);

  // Expense tracker state
  const [expData, setExpData] = useExpenseData();
  const [expMonth, setExpMonth] = useState(() => new Date());
  const [expSubTab, setExpSubTab] = useState('overview');
  const [showAddExpense, setShowAddExpense] = useState(false);

  const isDark = theme === 'dark';
  const metrics = useMemo(() => calc(data), [data]);

  // Real net worth history (from localStorage snapshots)
  const [nwHistory, setNwHistory] = useState(() => loadNetWorthHistory());
  // Save snapshot for current month whenever net worth changes
  useEffect(() => {
    const updated = saveNetWorthSnapshot(metrics.netWorth, metrics.totalAssets, metrics.totalDebt);
    setNwHistory(updated);
  // eslint-disable-next-line
  }, [metrics.netWorth, metrics.totalAssets, metrics.totalDebt]);

  const fiTarget = useMemo(() => fiNumber(data), [data]);

  // Calculator
  const calcResult = useMemo(() => calcInvestment(calcParams), [calcParams]);
  const updateCalcParam = (key, value) => setCalcParams(p => ({ ...p, [key]: value }));
  const switchPreset = (presetId) => {
    setCalcPreset(presetId);
    setCalcParams(CALC_PRESETS[presetId].defaults);
  };

  // Add calculator result as a real asset
  const addCalcAsProperty = () => {
    const newProperty = {
      id: uid(),
      name: `${CALC_PRESETS[calcPreset].label} (z kalkulátora)`,
      currentValue: calcParams.price,
      purchasePrice: calcParams.price,
      monthlyRent: calcParams.monthlyRent,
      monthlyCosts: calcParams.monthlyCosts,
      annualGrowth: calcParams.annualGrowth,
      mortgageBalance: calcParams.financing === 'mortgage' ? calcResult.loanAmount : 0,
      mortgageRate: calcParams.loanRate,
      monthlyPayment: calcParams.financing === 'mortgage' ? Math.round(calcResult.monthlyMortgage) : 0
    };
    setData(d => ({ ...d, properties: [...d.properties, newProperty] }));
    setActiveTab('assets');
    setActiveAssetTab('properties');
  };

  // ===== EXPENSE TRACKER computed + handlers =====
  const emk = expMonthKey(expMonth);
  const expTransactions = expData.months[emk] || [];
  const expMonthIncomeList = expData.monthIncome[emk] || [];

  const expFixedTotal = useMemo(() => expData.fixed.reduce((s, f) => s + (+f.amount || 0), 0), [expData.fixed]);
  const expVariableTotal = useMemo(() => expTransactions.reduce((s, t) => s + (+t.amount || 0), 0), [expTransactions]);
  const expMonthTotal = expFixedTotal + expVariableTotal;
  const expRecurringIncome = useMemo(() => expData.incomeSources.reduce((s, i) => s + (+i.amount || 0), 0), [expData.incomeSources]);
  const expOneOffIncome = useMemo(() => expMonthIncomeList.reduce((s, i) => s + (+i.amount || 0), 0), [expMonthIncomeList]);
  const expIncome = expRecurringIncome + expOneOffIncome;
  const expRemaining = expIncome - expMonthTotal;

  const expNow = new Date();
  const expIsCurrentMonth = expMonth.getFullYear() === expNow.getFullYear() && expMonth.getMonth() === expNow.getMonth();
  const expDaysInMonth = new Date(expMonth.getFullYear(), expMonth.getMonth() + 1, 0).getDate();
  const expDaysElapsed = expIsCurrentMonth ? expNow.getDate() : expDaysInMonth;
  const expDailyAvg = expDaysElapsed > 0 ? expVariableTotal / expDaysElapsed : 0;

  const expCategoryData = useMemo(() => {
    const map = {};
    expData.fixed.forEach(f => { map[f.category] = (map[f.category] || 0) + (+f.amount || 0); });
    expTransactions.forEach(t => { map[t.category] = (map[t.category] || 0) + (+t.amount || 0); });
    return Object.entries(map)
      .map(([id, value]) => ({ id, name: expCatById(id).name, value, color: expCatById(id).color }))
      .sort((a, b) => b.value - a.value);
  }, [expData.fixed, expTransactions]);

  const expDailyData = useMemo(() => {
    const map = {};
    for (let d = 1; d <= expDaysInMonth; d++) map[d] = 0;
    expTransactions.forEach(t => {
      const day = parseInt(t.date.slice(8, 10), 10);
      if (!isNaN(day)) map[day] = (map[day] || 0) + (+t.amount || 0);
    });
    return Object.entries(map).map(([day, value]) => ({ day: +day, value }));
  }, [expTransactions, expDaysInMonth]);

  const expGroupedByDay = useMemo(() => {
    const groups = {};
    expTransactions.forEach(t => { (groups[t.date] = groups[t.date] || []).push(t); });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [expTransactions]);

  const expChangeMonth = (delta) => setExpMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));

  const expAddTransaction = (tx) => {
    const txMonth = tx.date.slice(0, 7);
    setExpData(d => {
      const existing = d.months[txMonth] || [];
      return { ...d, months: { ...d.months, [txMonth]: [...existing, tx] } };
    });
  };
  const expQuickAdd = (preset) => expAddTransaction({ id: uid(), name: preset.name, amount: preset.amount, category: preset.category, date: todayISO() });
  const expDeleteTransaction = (id) => setExpData(d => ({ ...d, months: { ...d.months, [emk]: (d.months[emk] || []).filter(t => t.id !== id) } }));

  const expUpdateFixed = (id, u) => setExpData(d => ({ ...d, fixed: d.fixed.map(f => f.id === id ? u : f) }));
  const expAddFixed = () => setExpData(d => ({ ...d, fixed: [...d.fixed, { id: uid(), name: 'Nový výdavok', amount: 0, category: 'other' }] }));
  const expDeleteFixed = (id) => setExpData(d => ({ ...d, fixed: d.fixed.filter(f => f.id !== id) }));

  const expUpdateIncomeSource = (id, u) => setExpData(d => ({ ...d, incomeSources: d.incomeSources.map(s => s.id === id ? u : s) }));
  const expAddIncomeSource = () => setExpData(d => ({ ...d, incomeSources: [...d.incomeSources, { id: uid(), name: 'Nový zdroj', amount: 0, color: INCOME_COLORS[d.incomeSources.length % INCOME_COLORS.length] }] }));
  const expDeleteIncomeSource = (id) => setExpData(d => ({ ...d, incomeSources: d.incomeSources.filter(s => s.id !== id) }));

  const expAddMonthIncome = () => setExpData(d => {
    const ex = d.monthIncome[emk] || [];
    return { ...d, monthIncome: { ...d.monthIncome, [emk]: [...ex, { id: uid(), name: 'Jednorazový príjem', amount: 0, color: INCOME_COLORS[ex.length % INCOME_COLORS.length] }] } };
  });
  const expUpdateMonthIncome = (id, u) => setExpData(d => ({ ...d, monthIncome: { ...d.monthIncome, [emk]: (d.monthIncome[emk] || []).map(s => s.id === id ? u : s) } }));
  const expDeleteMonthIncome = (id) => setExpData(d => ({ ...d, monthIncome: { ...d.monthIncome, [emk]: (d.monthIncome[emk] || []).filter(s => s.id !== id) } }));

  const closeOnboarding = () => {
    setShowOnboarding(false);
    try { localStorage.setItem('inv-onboarded', '1'); } catch {}
  };

  // Update helpers
  const updateProperty = (id, updated) => setData(d => ({
    ...d, properties: d.properties.map(p => p.id === id ? updated : p)
  }));
  const updateEtf = (id, updated) => setData(d => ({
    ...d, etfs: d.etfs.map(p => p.id === id ? updated : p)
  }));
  const updateStartup = (id, updated) => setData(d => ({
    ...d, startups: d.startups.map(p => p.id === id ? updated : p)
  }));
  const updateDebt = (id, updated) => setData(d => ({
    ...d, debts: d.debts.map(p => p.id === id ? updated : p)
  }));

  const addProperty = () => setData(d => ({
    ...d, properties: [...d.properties, {
      id: uid(), name: 'Nová nehnuteľnosť', currentValue: 0, purchasePrice: 0,
      monthlyRent: 0, monthlyCosts: 0, annualGrowth: 3,
      mortgageBalance: 0, mortgageRate: 4, monthlyPayment: 0
    }]
  }));
  const addEtf = () => setData(d => ({
    ...d, etfs: [...d.etfs, {
      id: uid(), name: 'Nové ETF', platform: '', currentValue: 0, initialDeposit: 0,
      monthlyDeposit: 0, expectedReturn: 7, ter: 0.5, reinvest: true
    }]
  }));
  const addStartup = () => setData(d => ({
    ...d, startups: [...d.startups, {
      id: uid(), name: 'Nový startup', invested: 0, investmentDate: new Date().toISOString().split('T')[0],
      entryValuation: 0, currentValue: 0, successProb: 30, risk: 7
    }]
  }));
  const addDebt = () => setData(d => ({
    ...d, debts: [...d.debts, {
      id: uid(), bank: 'Nová banka', originalAmount: 0, remainingDebt: 0,
      rate: 5, monthlyPayment: 0, fixation: '', endDate: ''
    }]
  }));

  const deleteProperty = (id) => setData(d => ({ ...d, properties: d.properties.filter(p => p.id !== id) }));
  const deleteEtf = (id) => setData(d => ({ ...d, etfs: d.etfs.filter(p => p.id !== id) }));
  const deleteStartup = (id) => setData(d => ({ ...d, startups: d.startups.filter(p => p.id !== id) }));
  const deleteDebt = (id) => setData(d => ({ ...d, debts: d.debts.filter(p => p.id !== id) }));

  // Export PDF (using print)
  const exportPDF = () => {
    window.print();
  };

  // Reset data
  const resetData = () => {
    if (confirm('Naozaj chceš vymazať všetky dáta (majetok, výdavky, príjmy, históriu) a začať odznova?')) {
      setData(DEFAULT_DATA);
      setExpData({ fixed: DEFAULT_FIXED, incomeSources: DEFAULT_INCOME, months: {}, monthIncome: {} });
      try { localStorage.removeItem('inv-networth-history'); } catch {}
      setNwHistory([]);
    }
  };

  // Portfolio allocation
  const portfolioData = useMemo(() => {
    const items = [
      { name: 'Nehnuteľnosti', value: metrics.propertiesValue, color: '#3b82f6' },
      { name: 'ETF', value: metrics.etfValue, color: '#10b981' },
      { name: 'Startupy', value: metrics.startupsValue, color: '#f59e0b' },
      { name: 'Hotovosť', value: metrics.cashTotal, color: '#a78bfa' }
    ].filter(i => i.value > 0);
    return items;
  }, [metrics]);

  // Net worth change based on REAL stored history (first vs last snapshot)
  const netWorthChange = nwHistory.length > 1 && nwHistory[0].netWorth > 0
    ? ((metrics.netWorth - nwHistory[0].netWorth) / Math.abs(nwHistory[0].netWorth)) * 100
    : 0;

  // CAGR estimate from current data (rough)
  const cagrEstimate = useMemo(() => {
    if (metrics.totalAssets <= 0) return 0;
    // Use weighted return from assets
    const w = metrics.totalAssets;
    const propReturn = data.properties.reduce((s, p) => s + (+p.annualGrowth || 0) * (+p.currentValue || 0), 0) / Math.max(metrics.propertiesValue, 1);
    const etfReturn = data.etfs.reduce((s, e) => s + ((+e.expectedReturn || 0) - (+e.ter || 0)) * (+e.currentValue || 0), 0) / Math.max(metrics.etfValue, 1);
    const weighted =
      (propReturn * metrics.propertiesValue + etfReturn * metrics.etfValue + 8 * metrics.startupsValue + 1.5 * metrics.cashTotal) /
      Math.max(metrics.totalAssets, 1);
    return weighted;
  }, [data, metrics]);

  return (
    <div className={`${isDark ? 'dark' : ''} antialiased`}>
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-black text-zinc-900 dark:text-zinc-100 transition-colors duration-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
        {/* Ambient gradient blobs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl" />
          <div className="absolute top-1/2 -left-40 w-96 h-96 rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 blur-3xl" />
        </div>

        {/* Onboarding */}
        <AnimatePresence>
          {showOnboarding && <Onboarding onClose={closeOnboarding} theme={theme} />}
        </AnimatePresence>

        {/* Add expense modal */}
        <AnimatePresence>
          {showAddExpense && (
            <AddExpenseModal
              onClose={() => setShowAddExpense(false)}
              onAdd={expAddTransaction}
              defaultDate={expIsCurrentMonth ? todayISO() : `${emk}-01`}
            />
          )}
        </AnimatePresence>

        {/* Settings modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowSettings(false)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-semibold tracking-tight">Nastavenia</h2>
                  <button onClick={() => setShowSettings(false)} className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <Input
                    label="Mesačný príjem (net)"
                    type="number"
                    value={data.settings.monthlyIncome}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, monthlyIncome: +e.target.value }}))}
                    suffix="€"
                    hint="Tvoj čistý mesačný príjem"
                  />
                  <Input
                    label="Mesačné výdavky"
                    type="number"
                    value={data.settings.monthlyExpenses}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, monthlyExpenses: +e.target.value }}))}
                    suffix="€"
                    hint="Pravidelné mesačné výdavky"
                  />
                  <Input
                    label="Krízové výdavky (stres test)"
                    type="number"
                    value={data.settings.monthlyExpensesCrisis}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, monthlyExpensesCrisis: +e.target.value }}))}
                    suffix="€"
                    hint="Minimum keď orežeš nepodstatné výdavky"
                  />
                  <Input
                    label="Inflácia (ročne)"
                    type="number"
                    value={data.settings.inflationRate}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, inflationRate: +e.target.value }}))}
                    suffix="%"
                    hint="Slovenský priemer historicky cca 3%"
                  />
                  <Input
                    label="Vlastný cieľ"
                    type="number"
                    value={data.settings.customGoal}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, customGoal: +e.target.value }}))}
                    suffix="€"
                    hint="Kedy ho dosiahnete?"
                  />
                  <Input
                    label="Daň z kapitálových výnosov"
                    type="number"
                    value={data.settings.taxRate}
                    onChange={(e) => setData(d => ({ ...d, settings: { ...d.settings, taxRate: +e.target.value }}))}
                    suffix="%"
                  />
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <Button variant="danger" onClick={resetData}>
                    <RefreshCw className="w-3.5 h-3.5" />
                    Resetovať dáta
                  </Button>
                  <Button onClick={() => setShowSettings(false)}>Hotovo</Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 flex items-center justify-center">
                <Activity className="w-4 h-4 text-white dark:text-zinc-900" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-semibold tracking-tight">Portfolio</h1>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-500">Inteligentný investičný systém</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setHideValues(!hideValues)}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors"
                title="Skryť hodnoty"
              >
                {hideValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors"
                title="Tmavý mód"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={theme}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </motion.div>
                </AnimatePresence>
              </button>
              <button
                onClick={exportPDF}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors"
                title="Export PDF"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors"
                title="Nastavenia"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </motion.header>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-1 mb-6 p-1 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/60 backdrop-blur w-full sm:w-fit overflow-x-auto"
          >
            {[
              { id: 'overview', label: 'Prehľad', icon: BarChart3 },
              { id: 'assets', label: 'Aktíva', icon: Wallet },
              { id: 'debts', label: 'Dlhy', icon: CreditCard },
              { id: 'expenses', label: 'Výdavky', icon: Receipt },
              { id: 'income', label: 'Príjmy', icon: TrendingUp },
              { id: 'calculator', label: 'Kalkulátor', icon: Calculator },
              { id: 'goals', label: 'Ciele', icon: Target }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === t.id ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                {activeTab === t.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white dark:bg-zinc-800 rounded-xl shadow-sm"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <t.icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </motion.div>

          {/* OVERVIEW */}
          <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* HERO Net Worth */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-800 dark:from-white dark:to-zinc-200 text-white dark:text-zinc-900 p-6 sm:p-8 mb-6 overflow-hidden"
              >
                <div className="absolute inset-0 opacity-10">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={nwHistory}>
                      <defs>
                        <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="currentColor" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="netWorth" stroke="currentColor" fill="url(#heroGrad)" strokeWidth={1.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium opacity-70">Čistá hodnota majetku</span>
                    <InfoIcon tip="Net Worth = Aktíva − Dlhy" />
                  </div>
                  <div className="flex items-baseline gap-4 flex-wrap">
                    <h2 className="text-4xl sm:text-5xl font-semibold tracking-tighter">
                      {hideValues ? '••••••••' : formatEUR(metrics.netWorth)}
                    </h2>
                    {!hideValues && nwHistory.length > 1 && (
                      <div className="flex items-center gap-1">
                        {netWorthChange >= 0 ? (
                          <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 text-red-400" />
                        )}
                        <span className={`text-sm font-medium ${netWorthChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {netWorthChange >= 0 ? '+' : ''}{netWorthChange.toFixed(1)}% od začiatku
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[11px] opacity-60 mb-1">Aktíva</p>
                      <p className="text-base sm:text-lg font-semibold">{hideValues ? '•••' : formatEUR(metrics.totalAssets)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-60 mb-1">Dlhy</p>
                      <p className="text-base sm:text-lg font-semibold">{hideValues ? '•••' : formatEUR(metrics.totalDebt)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-60 mb-1">Mesačný príjem</p>
                      <p className="text-base sm:text-lg font-semibold">
                        {hideValues ? '•••' : formatEUR(data.settings.monthlyIncome || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-60 mb-1">Voľný kapitál/mes</p>
                      <p className={`text-base sm:text-lg font-semibold ${(data.settings.monthlyIncome - data.settings.monthlyExpenses) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {hideValues ? '•••' : formatEUR((data.settings.monthlyIncome || 0) - (data.settings.monthlyExpenses || 0))}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <KpiCard
                  icon={Percent} label="ROI portfólio" value={metrics.roi} accent={metrics.roi >= 0 ? 'green' : 'red'}
                  tip="Návratnosť celého portfólia" delay={0.05} hidden={hideValues}
                />
                <KpiCard
                  icon={TrendingUp} label="CAGR (odhad %)" value={cagrEstimate}
                  accent="blue" tip="Vážený ročný rast portfólia" delay={0.1} hidden={hideValues}
                />
                <KpiCard
                  icon={Activity} label="Leverage %" value={metrics.leverageRatio}
                  accent={metrics.leverageRatio > 50 ? 'amber' : 'zinc'}
                  tip="Pomer dlhov k aktívam (vysoký = riziko)" delay={0.15} hidden={hideValues}
                />
                <KpiCard
                  icon={Shield} label="Diverzifikácia %" value={metrics.diversification}
                  accent={metrics.diversification > 60 ? 'green' : 'amber'}
                  tip="Rozloženie portfólia (vyššie = lepšie)" delay={0.2} hidden={hideValues}
                />
                <KpiCard
                  icon={DollarSign} label="Ročný cashflow" value={metrics.annualCashflow}
                  accent={metrics.annualCashflow >= 0 ? 'green' : 'red'}
                  tip="Net cashflow za 12 mesiacov" delay={0.25} hidden={hideValues}
                />
                <KpiCard
                  icon={Zap} label="Reálny výnos %" value={metrics.realReturn}
                  accent={metrics.realReturn >= 0 ? 'green' : 'red'}
                  tip="Výnos po odpočítaní inflácie" delay={0.3} hidden={hideValues}
                />
                <KpiCard
                  icon={Shield} label="Rezerva (mes.)" value={metrics.emergencyMonths}
                  accent={metrics.emergencyMonths >= 6 ? 'green' : 'amber'}
                  tip="Mesiacov pokryté rezervou (ideál: 6)" delay={0.35} hidden={hideValues}
                />
                <KpiCard
                  icon={AlertCircle} label="Riziko (0-100)" value={metrics.riskScore}
                  accent={metrics.riskScore > 70 ? 'red' : metrics.riskScore > 40 ? 'amber' : 'green'}
                  tip="Vážený rizikový profil portfólia" delay={0.4} hidden={hideValues}
                />
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                {/* Net worth over time - REAL history */}
                <Card className="lg:col-span-2 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">Vývoj čistej hodnoty</h3>
                      <p className="text-xs text-zinc-500 mt-0.5">Reálne mesačné záznamy</p>
                    </div>
                  </div>
                  {nwHistory.length > 1 ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={nwHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={isDark ? '#fff' : '#18181b'} stopOpacity={0.2} />
                              <stop offset="100%" stopColor={isDark ? '#fff' : '#18181b'} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} vertical={false} />
                          <XAxis dataKey="label" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false}
                            tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                          <Tooltip content={<ChartTooltip />} />
                          <Area type="monotone" dataKey="netWorth" name="Net Worth" stroke={isDark ? '#fff' : '#18181b'} strokeWidth={2.5} fill="url(#nwGrad)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-72 flex flex-col items-center justify-center text-center px-6">
                      <Activity className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-3" />
                      <p className="text-sm text-zinc-500 max-w-sm">
                        Graf sa buduje z reálnych dát. Dnešná hodnota ({formatEUR(metrics.netWorth)}) je uložená.
                        Každý mesiac pribudne nový bod a uvidíš skutočný vývoj — žiadne odhady.
                      </p>
                    </div>
                  )}
                </Card>

                {/* Portfolio allocation */}
                <Card className="p-6">
                  <div className="mb-4">
                    <h3 className="text-base font-semibold tracking-tight">Rozloženie portfólia</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Podiel aktív</p>
                  </div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={portfolioData}
                          cx="50%" cy="50%"
                          innerRadius={50} outerRadius={75}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {portfolioData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-2">
                    {portfolioData.map(p => {
                      const pct = metrics.totalAssets > 0 ? (p.value / metrics.totalAssets) * 100 : 0;
                      return (
                        <div key={p.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                            <span className="text-zinc-600 dark:text-zinc-400">{p.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-900 dark:text-white font-medium">{pct.toFixed(1)}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Assets vs Debts + Cashflow */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-6">
                  <div className="mb-4">
                    <h3 className="text-base font-semibold tracking-tight">Aktíva vs Dlhy</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Štruktúra majetku</p>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Nehnut.', assets: metrics.propertiesValue, debt: metrics.propertyMortgage },
                        { name: 'ETF', assets: metrics.etfValue, debt: 0 },
                        { name: 'Startupy', assets: metrics.startupsValue, debt: 0 },
                        { name: 'Hotovosť', assets: metrics.cashTotal, debt: 0 },
                        { name: 'Iné dlhy', assets: 0, debt: metrics.otherDebts }
                      ]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} vertical={false} />
                        <XAxis dataKey="name" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false}
                          tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="assets" name="Aktíva" fill="#10b981" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="debt" name="Dlhy" fill="#ef4444" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="mb-4">
                    <h3 className="text-base font-semibold tracking-tight">Rozpis čistej hodnoty</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Z čoho sa skladá tvoj majetok (aktuálne)</p>
                  </div>
                  <div className="space-y-3 mt-2">
                    {[
                      { name: 'Nehnuteľnosti', value: metrics.propertiesValue, color: '#3b82f6' },
                      { name: 'ETF', value: metrics.etfValue, color: '#10b981' },
                      { name: 'Startupy', value: metrics.startupsValue, color: '#f59e0b' },
                      { name: 'Hotovosť', value: metrics.cashTotal, color: '#a78bfa' },
                      { name: 'Dlhy (−)', value: -metrics.totalDebt, color: '#ef4444' }
                    ].filter(i => i.value !== 0).map(item => {
                      const maxAbs = Math.max(metrics.totalAssets, metrics.totalDebt, 1);
                      const pct = (Math.abs(item.value) / maxAbs) * 100;
                      return (
                        <div key={item.name}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                              <span className="text-zinc-700 dark:text-zinc-300">{item.name}</span>
                            </div>
                            <span className={`font-semibold ${item.value < 0 ? 'text-red-500' : ''}`}>
                              {hideValues ? '•••' : formatEUR(item.value)}
                            </span>
                          </div>
                          <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: item.color }} />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-3 mt-1 border-t border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-between">
                      <span className="text-sm font-semibold">Čistá hodnota</span>
                      <span className="text-sm font-bold">{hideValues ? '•••' : formatEUR(metrics.netWorth)}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Cashflow situation - pre tvoj prípad */}
              <Card className="p-6 mt-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">Mesačný rozpočet</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Príjem vs. výdavky</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-emerald-500/10">
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-1">Príjem</p>
                    <p className="text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatEUR(data.settings.monthlyIncome || 0)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-red-500/10">
                    <p className="text-[11px] text-red-700 dark:text-red-400 uppercase tracking-wide mb-1">Výdavky</p>
                    <p className="text-xl font-semibold text-red-700 dark:text-red-400">
                      {formatEUR(data.settings.monthlyExpenses || 0)}
                    </p>
                  </div>
                  <div className={`p-4 rounded-2xl ${(data.settings.monthlyIncome - data.settings.monthlyExpenses) >= 0 ? 'bg-blue-500/10' : 'bg-amber-500/10'}`}>
                    <p className={`text-[11px] uppercase tracking-wide mb-1 ${(data.settings.monthlyIncome - data.settings.monthlyExpenses) >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-amber-700 dark:text-amber-400'}`}>
                      Voľný kapitál
                    </p>
                    <p className={`text-xl font-semibold ${(data.settings.monthlyIncome - data.settings.monthlyExpenses) >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-amber-700 dark:text-amber-400'}`}>
                      {formatEUR((data.settings.monthlyIncome || 0) - (data.settings.monthlyExpenses || 0))}
                    </p>
                  </div>
                </div>
                <div className="mt-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/40 text-[11px] text-zinc-600 dark:text-zinc-400">
                  <span className="font-medium">Stres test: </span>
                  Pri krízových výdavkoch {formatEUR(data.settings.monthlyExpensesCrisis || 0)} ti rezerva {formatEUR(data.cash.emergency)} vydrží <strong>{(data.cash.emergency / Math.max(data.settings.monthlyExpensesCrisis || 1, 1)).toFixed(1)} mesiacov</strong> bez príjmu.
                </div>
              </Card>
            </motion.div>
          )}

          {/* ASSETS */}
          {activeTab === 'assets' && (
            <motion.div
              key="assets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-1 mb-6 p-1 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/60 backdrop-blur w-fit overflow-x-auto">
                {[
                  { id: 'properties', label: 'Nehnuteľnosti', icon: Home, count: data.properties.length },
                  { id: 'etfs', label: 'ETF', icon: TrendingUp, count: data.etfs.length },
                  { id: 'startups', label: 'Startupy', icon: Rocket, count: data.startups.length },
                  { id: 'cash', label: 'Hotovosť', icon: Wallet }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setActiveAssetTab(t.id)}
                    className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      activeAssetTab === t.id ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    {activeAssetTab === t.id && (
                      <motion.div
                        layoutId="activeAssetTab"
                        className="absolute inset-0 bg-white dark:bg-zinc-800 rounded-xl shadow-sm"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <t.icon className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">{t.label}</span>
                    {t.count !== undefined && (
                      <span className="relative z-10 ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700">{t.count}</span>
                    )}
                  </button>
                ))}
              </div>

              {activeAssetTab === 'properties' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">Nehnuteľnosti</h3>
                      <p className="text-xs text-zinc-500">Celková hodnota: <span className="font-medium text-zinc-700 dark:text-zinc-300">{formatEUR(metrics.propertiesValue)}</span></p>
                    </div>
                    <Button onClick={addProperty}>
                      <Plus className="w-3.5 h-3.5" />
                      Pridať
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {data.properties.map(p => (
                        <PropertyCard key={p.id} item={p} onChange={(u) => updateProperty(p.id, u)} onDelete={() => deleteProperty(p.id)} />
                      ))}
                    </AnimatePresence>
                  </div>
                  {data.properties.length === 0 && (
                    <Card className="p-12 text-center">
                      <Home className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
                      <p className="text-sm text-zinc-500">Žiadne nehnuteľnosti. Pridajte prvú.</p>
                    </Card>
                  )}
                </>
              )}

              {activeAssetTab === 'etfs' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">ETF investície</h3>
                      <p className="text-xs text-zinc-500">Celková hodnota: <span className="font-medium text-zinc-700 dark:text-zinc-300">{formatEUR(metrics.etfValue)}</span></p>
                    </div>
                    <Button onClick={addEtf}>
                      <Plus className="w-3.5 h-3.5" />
                      Pridať
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {data.etfs.map(e => (
                        <EtfCard key={e.id} item={e} onChange={(u) => updateEtf(e.id, u)} onDelete={() => deleteEtf(e.id)} />
                      ))}
                    </AnimatePresence>
                  </div>
                  {data.etfs.length === 0 && (
                    <Card className="p-12 text-center">
                      <TrendingUp className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
                      <p className="text-sm text-zinc-500">Žiadne ETF. Pridajte prvé.</p>
                    </Card>
                  )}
                </>
              )}

              {activeAssetTab === 'startups' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">Startup investície</h3>
                      <p className="text-xs text-zinc-500">Celková hodnota: <span className="font-medium text-zinc-700 dark:text-zinc-300">{formatEUR(metrics.startupsValue)}</span> · Vážená: <span className="font-medium">{formatEUR(metrics.startupsExpected)}</span></p>
                    </div>
                    <Button onClick={addStartup}>
                      <Plus className="w-3.5 h-3.5" />
                      Pridať
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {data.startups.map(s => (
                        <StartupCard key={s.id} item={s} onChange={(u) => updateStartup(s.id, u)} onDelete={() => deleteStartup(s.id)} />
                      ))}
                    </AnimatePresence>
                  </div>
                  {data.startups.length === 0 && (
                    <Card className="p-12 text-center">
                      <Rocket className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
                      <p className="text-sm text-zinc-500">Žiadne startup investície.</p>
                    </Card>
                  )}
                </>
              )}

              {activeAssetTab === 'cash' && (
                <>
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold tracking-tight">Hotovosť a likvidita</h3>
                    <p className="text-xs text-zinc-500">Celková hotovosť: <span className="font-medium text-zinc-700 dark:text-zinc-300">{formatEUR(metrics.cashTotal)}</span></p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                          <Shield className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Rezerva</p>
                          <p className="text-[10px] text-zinc-500">Pre prípad núdze</p>
                        </div>
                      </div>
                      <Input
                        type="number"
                        value={data.cash.emergency}
                        onChange={(e) => setData(d => ({ ...d, cash: { ...d.cash, emergency: +e.target.value }}))}
                        suffix="€"
                        hint={`Pokrýva ${metrics.emergencyMonths.toFixed(1)} mesiacov výdavkov`}
                      />
                    </Card>
                    <Card className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-9 h-9 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                          <Wallet className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Sporiace účty</p>
                          <p className="text-[10px] text-zinc-500">Krátkodobé úspory</p>
                        </div>
                      </div>
                      <Input
                        type="number"
                        value={data.cash.savings}
                        onChange={(e) => setData(d => ({ ...d, cash: { ...d.cash, savings: +e.target.value }}))}
                        suffix="€"
                      />
                    </Card>
                    <Card className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-9 h-9 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                          <Zap className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Voľný kapitál</p>
                          <p className="text-[10px] text-zinc-500">Pripravený na investovanie</p>
                        </div>
                      </div>
                      <Input
                        type="number"
                        value={data.cash.free}
                        onChange={(e) => setData(d => ({ ...d, cash: { ...d.cash, free: +e.target.value }}))}
                        suffix="€"
                      />
                    </Card>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* DEBTS */}
          {activeTab === 'debts' && (
            <motion.div
              key="debts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">Dlhy a úvery</h3>
                  <p className="text-xs text-zinc-500">
                    Celkový dlh: <span className="font-medium text-zinc-700 dark:text-zinc-300">{formatEUR(metrics.totalDebt)}</span> · 
                    Z toho hypotéky: <span className="font-medium">{formatEUR(metrics.propertyMortgage)}</span>
                  </p>
                </div>
                <Button onClick={addDebt}>
                  <Plus className="w-3.5 h-3.5" />
                  Pridať úver
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                <Card className="p-5">
                  <p className="text-xs text-zinc-500 mb-1">Debt-to-Assets ratio</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-semibold tracking-tight">{(metrics.debtToAssets * 100).toFixed(1)}%</p>
                    <span className={`text-xs font-medium ${
                      metrics.debtToAssets < 0.3 ? 'text-emerald-600' : 
                      metrics.debtToAssets < 0.5 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {metrics.debtToAssets < 0.3 ? 'Konzervatívne' : metrics.debtToAssets < 0.5 ? 'Stredné' : 'Vysoké riziko'}
                    </span>
                  </div>
                  <div className="mt-3 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, metrics.debtToAssets * 100)}%` }}
                      transition={{ duration: 0.8 }}
                      className={`h-full rounded-full ${
                        metrics.debtToAssets < 0.3 ? 'bg-emerald-500' :
                        metrics.debtToAssets < 0.5 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                </Card>
                <Card className="p-5">
                  <p className="text-xs text-zinc-500 mb-1">Mesačné splátky úverov</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-semibold tracking-tight text-red-500">{formatEUR(metrics.otherDebtPayments)}</p>
                  </div>
                  <p className="mt-2 text-[11px] text-zinc-500">+ hypotéky: {formatEUR(data.properties.reduce((s, p) => s + (+p.monthlyPayment || 0), 0))}</p>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AnimatePresence>
                  {data.debts.map(d => (
                    <DebtCard key={d.id} item={d} onChange={(u) => updateDebt(d.id, u)} onDelete={() => deleteDebt(d.id)} />
                  ))}
                </AnimatePresence>
              </div>
              {data.debts.length === 0 && (
                <Card className="p-12 text-center">
                  <CreditCard className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
                  <p className="text-sm text-zinc-500">Žiadne úvery. Skvelé!</p>
                </Card>
              )}
            </motion.div>
          )}

          {/* EXPENSES */}
          {activeTab === 'expenses' && (
            <motion.div key="expenses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              {/* Month switcher */}
              <div className="flex items-center justify-between mb-5">
                <button onClick={() => expChangeMonth(-1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="text-center">
                  <h3 className="text-lg font-semibold tracking-tight">{MONTHS_SK[expMonth.getMonth()]} {expMonth.getFullYear()}</h3>
                  {expIsCurrentMonth && <p className="text-[11px] text-zinc-500">Aktuálny mesiac · deň {expNow.getDate()}/{expDaysInMonth}</p>}
                </div>
                <button onClick={() => expChangeMonth(1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Hero summary */}
              <motion.div key={emk} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-800 dark:from-white dark:to-zinc-200 text-white dark:text-zinc-900 p-6 mb-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24" />
                <div className="relative">
                  <p className="text-xs opacity-70 mb-1">Minuté tento mesiac</p>
                  <h2 className="text-4xl font-semibold tracking-tighter">{hideValues ? '••••••' : formatEUR2(expMonthTotal)}</h2>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-[10px] opacity-60 mb-0.5">Fixné</p>
                      <p className="text-sm font-semibold">{hideValues ? '•••' : formatEUR(expFixedTotal)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60 mb-0.5">Variabilné</p>
                      <p className="text-sm font-semibold">{hideValues ? '•••' : formatEUR(expVariableTotal)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60 mb-0.5">Zostáva z príjmu</p>
                      <p className={`text-sm font-semibold ${expRemaining >= 0 ? 'text-emerald-400 dark:text-emerald-600' : 'text-red-400 dark:text-red-500'}`}>
                        {hideValues ? '•••' : formatEUR(expRemaining)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[10px] opacity-70 mb-1">
                      <span>Využitie príjmu</span>
                      <span>{expIncome > 0 ? ((expMonthTotal / expIncome) * 100).toFixed(0) : 0}%</span>
                    </div>
                    <div className="h-1.5 bg-white/20 dark:bg-black/10 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, expIncome > 0 ? (expMonthTotal / expIncome) * 100 : 0)}%` }}
                        transition={{ duration: 0.6 }} className={`h-full rounded-full ${expMonthTotal > expIncome ? 'bg-red-400' : 'bg-emerald-400'}`} />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-1"><Calendar className="w-3.5 h-3.5 text-zinc-400" /><p className="text-[11px] text-zinc-500">Denný priemer (variabilné)</p></div>
                  <p className="text-xl font-semibold tracking-tight">{hideValues ? '•••' : formatEUR2(expDailyAvg)}</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-1"><TrendingDown className="w-3.5 h-3.5 text-zinc-400" /><p className="text-[11px] text-zinc-500">Odhad na celý mesiac</p></div>
                  <p className="text-xl font-semibold tracking-tight">{hideValues ? '•••' : formatEUR(expFixedTotal + expDailyAvg * expDaysInMonth)}</p>
                </Card>
              </div>

              {/* Quick add bar */}
              <div className="mb-6">
                <p className="text-xs font-medium text-zinc-500 mb-2 flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> Rýchle pridanie (na dnes)</p>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {QUICK_ADD.map((q, i) => {
                    const Icon = q.icon; const cat = expCatById(q.category);
                    return (
                      <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => expQuickAdd(q)}
                        className="flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/80 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${cat.color}20` }}>
                          <Icon className="w-3.5 h-3.5" style={{ color: cat.color }} />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-medium leading-none">{q.name}</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">{formatEUR(q.amount)}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Add button + sub-tabs */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 p-1 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/60 backdrop-blur w-fit overflow-x-auto">
                  {[
                    { id: 'overview', label: 'Prehľad', icon: BarChart3 },
                    { id: 'daily', label: 'Denné', icon: List },
                    { id: 'fixed', label: 'Fixné', icon: Repeat }
                  ].map(t => (
                    <button key={t.id} onClick={() => setExpSubTab(t.id)}
                      className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${expSubTab === t.id ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}>
                      {expSubTab === t.id && <motion.div layoutId="expSubTab" className="absolute inset-0 bg-white dark:bg-zinc-800 rounded-xl shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                      <t.icon className="w-3.5 h-3.5 relative z-10" /><span className="relative z-10">{t.label}</span>
                    </button>
                  ))}
                </div>
                <Button onClick={() => setShowAddExpense(true)} size="sm"><Plus className="w-3.5 h-3.5" /> Pridať</Button>
              </div>

              {/* Sub-tab: overview */}
              {expSubTab === 'overview' && (
                <>
                  <Card className="p-6 mb-4">
                    <h3 className="text-base font-semibold tracking-tight mb-1">Kam idú peniaze</h3>
                    <p className="text-xs text-zinc-500 mb-4">Rozdelenie podľa kategórie (fixné + variabilné)</p>
                    {expCategoryData.length > 0 ? (
                      <>
                        <div className="h-52">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={expCategoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" stroke="none">
                                {expCategoryData.map((e, i) => <Cell key={i} fill={e.color} />)}
                              </Pie>
                              <Tooltip content={<ChartTooltip />} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="space-y-2 mt-2">
                          {expCategoryData.map(c => {
                            const pct = expMonthTotal > 0 ? (c.value / expMonthTotal) * 100 : 0;
                            return (
                              <div key={c.id}>
                                <div className="flex items-center justify-between text-xs mb-1">
                                  <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} /><span className="text-zinc-700 dark:text-zinc-300">{c.name}</span></div>
                                  <span className="font-semibold">{hideValues ? '•••' : formatEUR(c.value)} <span className="text-zinc-400 font-normal">({pct.toFixed(0)}%)</span></span>
                                </div>
                                <div className="h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} /></div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : <div className="text-center py-8 text-sm text-zinc-500">Žiadne výdavky tento mesiac</div>}
                  </Card>
                  <Card className="p-6">
                    <h3 className="text-base font-semibold tracking-tight mb-1">Denné výdavky</h3>
                    <p className="text-xs text-zinc-500 mb-4">Variabilné výdavky počas mesiaca</p>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={expDailyData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} vertical={false} />
                          <XAxis dataKey="day" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={10} tickLine={false} axisLine={false} interval={4} />
                          <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `€${v}`} />
                          <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? '#ffffff10' : '#00000008' }} />
                          <Bar dataKey="value" name="Výdavky" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </>
              )}

              {/* Sub-tab: daily */}
              {expSubTab === 'daily' && (
                expGroupedByDay.length === 0 ? (
                  <Card className="p-12 text-center">
                    <Receipt className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
                    <p className="text-sm text-zinc-500">Žiadne denné výdavky tento mesiac.</p>
                    <p className="text-xs text-zinc-400 mt-1">Použi rýchle pridanie alebo tlačidlo Pridať.</p>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {expGroupedByDay.map(([date, txns]) => {
                      const d = new Date(date);
                      const dayTotal = txns.reduce((s, t) => s + (+t.amount || 0), 0);
                      return (
                        <div key={date}>
                          <div className="flex items-center justify-between mb-2 px-1">
                            <p className="text-xs font-medium text-zinc-500">{DAYS_SK[d.getDay()]} {d.getDate()}. {MONTHS_SK[d.getMonth()].toLowerCase()}</p>
                            <p className="text-xs font-semibold">{hideValues ? '•••' : formatEUR2(dayTotal)}</p>
                          </div>
                          <Card className="divide-y divide-zinc-100 dark:divide-zinc-800/60 overflow-hidden">
                            <AnimatePresence>
                              {txns.map(t => {
                                const cat = expCatById(t.category); const Icon = cat.icon;
                                return (
                                  <motion.div key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }} className="flex items-center gap-3 p-3 group">
                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${cat.color}20` }}><Icon className="w-4 h-4" style={{ color: cat.color }} /></div>
                                    <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{t.name}</p><p className="text-[11px] text-zinc-500">{cat.name}</p></div>
                                    <p className="text-sm font-semibold">{hideValues ? '•••' : formatEUR2(t.amount)}</p>
                                    <button onClick={() => expDeleteTransaction(t.id)} className="p-1.5 rounded-full hover:bg-red-500/10 text-zinc-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                  </motion.div>
                                );
                              })}
                            </AnimatePresence>
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                )
              )}

              {/* Sub-tab: fixed */}
              {expSubTab === 'fixed' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">Fixné mesačné výdavky</h3>
                      <p className="text-xs text-zinc-500">Opakujú sa každý mesiac · Spolu {formatEUR2(expFixedTotal)}</p>
                    </div>
                    <Button onClick={expAddFixed} size="sm"><Plus className="w-3.5 h-3.5" /> Pridať</Button>
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {expData.fixed.map(f => <FixedEditor key={f.id} item={f} onChange={(u) => expUpdateFixed(f.id, u)} onDelete={() => expDeleteFixed(f.id)} />)}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* INCOME */}
          {activeTab === 'income' && (
            <motion.div key="income" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              {/* Month switcher */}
              <div className="flex items-center justify-between mb-5">
                <button onClick={() => expChangeMonth(-1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"><ChevronLeft className="w-5 h-5" /></button>
                <div className="text-center"><h3 className="text-lg font-semibold tracking-tight">{MONTHS_SK[expMonth.getMonth()]} {expMonth.getFullYear()}</h3></div>
                <button onClick={() => expChangeMonth(1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"><ChevronRight className="w-5 h-5" /></button>
              </div>

              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                className="rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-6 mb-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24" />
                <div className="relative">
                  <p className="text-xs opacity-80 mb-1">Celkový príjem tento mesiac</p>
                  <h2 className="text-4xl font-semibold tracking-tighter">{hideValues ? '••••••' : formatEUR2(expIncome)}</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div><p className="text-[10px] opacity-70 mb-0.5">Pravidelný</p><p className="text-sm font-semibold">{hideValues ? '•••' : formatEUR(expRecurringIncome)}</p></div>
                    <div><p className="text-[10px] opacity-70 mb-0.5">Jednorazový</p><p className="text-sm font-semibold">{hideValues ? '•••' : formatEUR(expOneOffIncome)}</p></div>
                  </div>
                </div>
              </motion.div>

              <Card className="p-5 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">Príjem vs výdavky</p>
                  <span className={`text-sm font-semibold ${expRemaining >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{expRemaining >= 0 ? '+' : ''}{hideValues ? '•••' : formatEUR2(expRemaining)}</span>
                </div>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1"><span className="text-zinc-500">Príjem</span><span className="font-medium">{hideValues ? '•••' : formatEUR(expIncome)}</span></div>
                    <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1"><span className="text-zinc-500">Výdavky</span><span className="font-medium">{hideValues ? '•••' : formatEUR(expMonthTotal)}</span></div>
                    <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${expIncome > 0 ? Math.min(100, (expMonthTotal / expIncome) * 100) : 0}%` }} transition={{ duration: 0.6 }}
                        className={`h-full rounded-full ${expMonthTotal > expIncome ? 'bg-red-500' : 'bg-amber-500'}`} />
                    </div>
                  </div>
                </div>
              </Card>

              <div className="flex items-center justify-between mb-3">
                <div><h3 className="text-base font-semibold tracking-tight">Pravidelné zdroje</h3><p className="text-xs text-zinc-500">Opakujú sa každý mesiac</p></div>
                <Button onClick={expAddIncomeSource} size="sm"><Plus className="w-3.5 h-3.5" /> Pridať</Button>
              </div>
              <div className="space-y-2 mb-6">
                <AnimatePresence>
                  {expData.incomeSources.map(s => <IncomeEditor key={s.id} item={s} onChange={(u) => expUpdateIncomeSource(s.id, u)} onDelete={() => expDeleteIncomeSource(s.id)} />)}
                </AnimatePresence>
                {expData.incomeSources.length === 0 && (
                  <Card className="p-6 text-center"><Briefcase className="w-6 h-6 mx-auto text-zinc-400 mb-2" /><p className="text-sm text-zinc-500">Žiadne pravidelné zdroje. Pridaj napríklad živnosť.</p></Card>
                )}
              </div>

              <div className="flex items-center justify-between mb-3">
                <div><h3 className="text-base font-semibold tracking-tight">Jednorazový príjem</h3><p className="text-xs text-zinc-500">Len pre {MONTHS_SK[expMonth.getMonth()].toLowerCase()} (futbal, bonus…)</p></div>
                <Button onClick={expAddMonthIncome} size="sm" variant="secondary"><Plus className="w-3.5 h-3.5" /> Pridať</Button>
              </div>
              <div className="space-y-2">
                <AnimatePresence>
                  {expMonthIncomeList.map(s => <IncomeEditor key={s.id} item={s} onChange={(u) => expUpdateMonthIncome(s.id, u)} onDelete={() => expDeleteMonthIncome(s.id)} />)}
                </AnimatePresence>
                {expMonthIncomeList.length === 0 && (
                  <Card className="p-6 text-center"><Banknote className="w-6 h-6 mx-auto text-zinc-400 mb-2" /><p className="text-sm text-zinc-500">Žiadny jednorazový príjem tento mesiac.</p></Card>
                )}
              </div>
            </motion.div>
          )}

          {/* CALCULATOR */}
          {activeTab === 'calculator' && (
            <motion.div
              key="calculator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold tracking-tight">Investičný kalkulátor</h3>
                <p className="text-xs text-zinc-500">Vyklikaj si parameter, okamžite uvidíš návratnosť a vývoj</p>
              </div>

              {/* Preset selector */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
                {Object.values(CALC_PRESETS).map(preset => (
                  <motion.button
                    key={preset.id}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => switchPreset(preset.id)}
                    className={`relative p-4 rounded-2xl border text-left transition-all ${
                      calcPreset === preset.id
                        ? 'border-zinc-900 dark:border-white bg-white dark:bg-zinc-800 shadow-md'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-900/40 hover:bg-white/80 dark:hover:bg-zinc-900/60'
                    }`}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center mb-2"
                      style={{ background: `${preset.color}20` }}
                    >
                      <preset.icon className="w-4 h-4" style={{ color: preset.color }} />
                    </div>
                    <p className="text-sm font-semibold">{preset.label}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-2">{preset.desc}</p>
                    {calcPreset === preset.id && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white dark:text-zinc-900" />
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Verdict hero card */}
              <motion.div
                key={`${calcPreset}-${calcResult.score}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`relative rounded-3xl p-6 sm:p-8 mb-6 overflow-hidden text-white ${
                  calcResult.score >= 70
                    ? 'bg-gradient-to-br from-emerald-600 to-emerald-800'
                    : calcResult.score >= 50
                    ? 'bg-gradient-to-br from-blue-600 to-blue-800'
                    : calcResult.score >= 30
                    ? 'bg-gradient-to-br from-amber-600 to-amber-800'
                    : 'bg-gradient-to-br from-red-600 to-red-800'
                }`}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-medium opacity-80">Verdikt</span>
                    <div className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">
                      Skóre {calcResult.score}/100
                    </div>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2">
                    {calcResult.score >= 70 ? 'Výborná investícia' :
                     calcResult.score >= 50 ? 'Solídna investícia' :
                     calcResult.score >= 30 ? 'Priemerná investícia' : 'Slabá investícia'}
                  </h2>
                  <p className="text-sm opacity-90 max-w-2xl">
                    {calcResult.score >= 70 ?
                      `Pri tejto cene a parametroch dostaneš ${calcResult.cashOnCash.toFixed(1)}% cash-on-cash výnos. Po ${calcParams.sellAfterYears} rokoch zarobíš približne ${formatEUR(calcResult.totalProfit)}.` :
                     calcResult.score >= 50 ?
                      `Návratnosť je rozumná (${calcResult.cashOnCash.toFixed(1)}% ročne z vloženej hotovosti). Investícia má zmysel ak veríš v rast hodnoty v lokalite.` :
                     calcResult.score >= 30 ?
                      `Výnos je nižší ako trh ETF (${calcResult.cashOnCash.toFixed(1)}% vs ~7%). Pouvažuj o lepšej cene alebo vyššom prenájme.` :
                      `Cashflow alebo návratnosť nie sú dobré. ${calcResult.monthlyNet < 0 ? 'Investícia stráca peniaze každý mesiac.' : 'Lepšie zvážiť alternatívy.'}`}
                  </p>

                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[11px] opacity-70 mb-1">Mesačný čistý príjem</p>
                      <p className={`text-lg font-semibold ${calcResult.monthlyNet >= 0 ? '' : 'text-red-200'}`}>
                        {formatEUR(calcResult.monthlyNet)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-70 mb-1">Návratnosť (cash-on-cash)</p>
                      <p className="text-lg font-semibold">{calcResult.cashOnCash.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-70 mb-1">Doba návratnosti</p>
                      <p className="text-lg font-semibold">
                        {calcResult.paybackYears === null || calcResult.paybackYears > 99
                          ? '∞'
                          : `${calcResult.paybackYears.toFixed(1)} r`}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-70 mb-1">Anualizovaný výnos</p>
                      <p className="text-lg font-semibold">{calcResult.annualizedReturn.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Inputs + Results layout */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
                {/* Inputs */}
                <Card className="lg:col-span-2 p-6">
                  <h3 className="text-base font-semibold tracking-tight mb-1">Parametre</h3>
                  <p className="text-xs text-zinc-500 mb-5">Zmeň hodnoty, výpočty bežia naživo</p>

                  <div className="space-y-4">
                    {/* Price */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Cena</label>
                        <span className="text-xs font-semibold">{formatEUR(calcParams.price)}</span>
                      </div>
                      <input
                        type="range"
                        min="1000"
                        max={calcPreset === 'apartment' || calcPreset === 'commercial' ? 500000 : 100000}
                        step="500"
                        value={calcParams.price}
                        onChange={(e) => updateCalcParam('price', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                      <input
                        type="number"
                        value={calcParams.price}
                        onChange={(e) => updateCalcParam('price', +e.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
                      />
                    </div>

                    {/* Monthly rent */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Mesačný prenájom</label>
                        <span className="text-xs font-semibold">{formatEUR(calcParams.monthlyRent)}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={calcPreset === 'apartment' || calcPreset === 'commercial' ? 2500 : 500}
                        step="5"
                        value={calcParams.monthlyRent}
                        onChange={(e) => updateCalcParam('monthlyRent', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                    </div>

                    {/* Monthly costs */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Mesačné náklady</label>
                        <span className="text-xs font-semibold">{formatEUR(calcParams.monthlyCosts)}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        step="5"
                        value={calcParams.monthlyCosts}
                        onChange={(e) => updateCalcParam('monthlyCosts', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                      <p className="mt-1 text-[10px] text-zinc-500">Údržba, dane, poistka, správa…</p>
                    </div>

                    {/* Annual growth */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Ročný rast hodnoty v meste</label>
                        <span className="text-xs font-semibold">{calcParams.annualGrowth.toFixed(1)}%</span>
                      </div>
                      <input
                        type="range"
                        min="-2"
                        max="10"
                        step="0.1"
                        value={calcParams.annualGrowth}
                        onChange={(e) => updateCalcParam('annualGrowth', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                      <p className="mt-1 text-[10px] text-zinc-500">Bratislava ~5%, regióny ~2-3%, vidiek ~0-1%</p>
                    </div>

                    {/* Vacancy rate */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Neobsadenosť</label>
                        <span className="text-xs font-semibold">{calcParams.vacancyRate}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        step="1"
                        value={calcParams.vacancyRate}
                        onChange={(e) => updateCalcParam('vacancyRate', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                      <p className="mt-1 text-[10px] text-zinc-500">Koľko % roka je nehnuteľnosť prázdna</p>
                    </div>

                    {/* Financing toggle */}
                    <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
                      <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2 block">Financovanie</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => updateCalcParam('financing', 'cash')}
                          className={`p-2.5 rounded-xl border text-xs font-medium transition-all ${
                            calcParams.financing === 'cash'
                              ? 'border-zinc-900 dark:border-white bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          Cash (celé)
                        </button>
                        <button
                          onClick={() => updateCalcParam('financing', 'mortgage')}
                          className={`p-2.5 rounded-xl border text-xs font-medium transition-all ${
                            calcParams.financing === 'mortgage'
                              ? 'border-zinc-900 dark:border-white bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          Hypotéka
                        </button>
                      </div>
                    </div>

                    {/* Mortgage details (conditional) */}
                    {calcParams.financing === 'mortgage' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4 overflow-hidden"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Vlastný vklad</label>
                            <span className="text-xs font-semibold">
                              {formatEUR(calcParams.downPayment)} ({((calcParams.downPayment/Math.max(calcParams.price,1))*100).toFixed(0)}%)
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max={calcParams.price}
                            step="500"
                            value={calcParams.downPayment}
                            onChange={(e) => updateCalcParam('downPayment', +e.target.value)}
                            className="w-full accent-zinc-900 dark:accent-white"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Úroková sadzba</label>
                            <span className="text-xs font-semibold">{calcParams.loanRate.toFixed(2)}%</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="12"
                            step="0.1"
                            value={calcParams.loanRate}
                            onChange={(e) => updateCalcParam('loanRate', +e.target.value)}
                            className="w-full accent-zinc-900 dark:accent-white"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Doba splácania</label>
                            <span className="text-xs font-semibold">{calcParams.loanYears} rokov</span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="40"
                            step="1"
                            value={calcParams.loanYears}
                            onChange={(e) => updateCalcParam('loanYears', +e.target.value)}
                            className="w-full accent-zinc-900 dark:accent-white"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-600 dark:text-zinc-400">Mesačná splátka:</span>
                            <span className="font-semibold">{formatEUR(calcResult.monthlyMortgage)}</span>
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-zinc-600 dark:text-zinc-400">Suma úveru:</span>
                            <span className="font-semibold">{formatEUR(calcResult.loanAmount)}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Sell after years */}
                    <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Horizont (predaj po)</label>
                        <span className="text-xs font-semibold">{calcParams.sellAfterYears} rokov</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="30"
                        step="1"
                        value={calcParams.sellAfterYears}
                        onChange={(e) => updateCalcParam('sellAfterYears', +e.target.value)}
                        className="w-full accent-zinc-900 dark:accent-white"
                      />
                    </div>
                  </div>
                </Card>

                {/* Results */}
                <div className="lg:col-span-3 space-y-4">
                  {/* Key metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Card className="p-4">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wide mb-1">Vložená hotovosť</p>
                      <p className="text-base font-semibold">{formatEUR(calcResult.cashInvested)}</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wide mb-1">Gross Yield</p>
                      <p className="text-base font-semibold">{calcResult.grossYieldAnnual.toFixed(2)}%</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wide mb-1">Net Yield</p>
                      <p className={`text-base font-semibold ${calcResult.netYieldAnnual >= 0 ? '' : 'text-red-500'}`}>
                        {calcResult.netYieldAnnual.toFixed(2)}%
                      </p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wide mb-1">Ročný čistý príjem</p>
                      <p className={`text-base font-semibold ${calcResult.annualNet >= 0 ? '' : 'text-red-500'}`}>
                        {formatEUR(calcResult.annualNet)}
                      </p>
                    </Card>
                  </div>

                  {/* Property value over time */}
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-base font-semibold tracking-tight">Vývoj hodnoty</h3>
                        <p className="text-xs text-zinc-500 mt-0.5">Pri {calcParams.annualGrowth.toFixed(1)}% ročnom raste</p>
                      </div>
                    </div>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={calcResult.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="calcVal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="calcEq" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} vertical={false} />
                          <XAxis dataKey="year" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}r`} />
                          <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                          <Tooltip content={<ChartTooltip />} />
                          <Legend wrapperStyle={{ fontSize: '11px' }} iconType="circle" />
                          <Area type="monotone" dataKey="propertyValue" name="Hodnota majetku" stroke="#3b82f6" strokeWidth={2} fill="url(#calcVal)" />
                          <Area type="monotone" dataKey="equity" name="Vlastné imanie" stroke="#10b981" strokeWidth={2} fill="url(#calcEq)" />
                          {calcResult.loanAmount > 0 && (
                            <Line type="monotone" dataKey="loanBalance" name="Zostatok úveru" stroke="#ef4444" strokeWidth={2} dot={false} />
                          )}
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* Cumulative cashflow */}
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-base font-semibold tracking-tight">Kumulatívny cashflow</h3>
                        <p className="text-xs text-zinc-500 mt-0.5">Koľko zarobíš z prenájmu v čase</p>
                      </div>
                    </div>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={calcResult.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="calcCF" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} vertical={false} />
                          <XAxis dataKey="year" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}r`} />
                          <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                          <Tooltip content={<ChartTooltip />} />
                          <Area type="monotone" dataKey="cumCashflow" name="Kumul. cashflow" stroke="#8b5cf6" strokeWidth={2} fill="url(#calcCF)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Final breakdown */}
              <Card className="p-6 mb-6">
                <h3 className="text-base font-semibold tracking-tight mb-1">
                  Konečný účet po {calcParams.sellAfterYears} rokoch
                </h3>
                <p className="text-xs text-zinc-500 mb-5">Ak by si po tomto čase predal/a</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-500/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm">Hodnota majetku pri predaji</span>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatEUR(calcResult.series[calcParams.sellAfterYears]?.propertyValue || 0)}
                    </span>
                  </div>

                  {calcResult.loanAmount > 0 && (
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-red-500/5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center">
                          <CreditCard className="w-4 h-4 text-red-600" />
                        </div>
                        <span className="text-sm">Zostatok úveru</span>
                      </div>
                      <span className="text-sm font-semibold text-red-500">
                        -{formatEUR(calcResult.series[calcParams.sellAfterYears]?.loanBalance || 0)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                        <Coins className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-sm">Kumulatívny cashflow z prenájmu</span>
                    </div>
                    <span className={`text-sm font-semibold ${calcResult.finalCumCashflow >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {calcResult.finalCumCashflow >= 0 ? '+' : ''}{formatEUR(calcResult.finalCumCashflow)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-500/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-zinc-500/15 flex items-center justify-center">
                        <Wallet className="w-4 h-4 text-zinc-600" />
                      </div>
                      <span className="text-sm">Pôvodne vložená hotovosť</span>
                    </div>
                    <span className="text-sm font-semibold text-zinc-600">
                      -{formatEUR(calcResult.cashInvested)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-500/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center">
                        <Percent className="w-4 h-4 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm">Daň z kapitálových výnosov (odhad)</p>
                        <p className="text-[10px] text-zinc-500">Závisí od dĺžky vlastníctva a daňového režimu</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-amber-600">
                      -{formatEUR(calcResult.capGainsTax)}
                    </span>
                  </div>

                  <div className="pt-3 border-t-2 border-zinc-300 dark:border-zinc-700">
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-emerald-500/5">
                      <span className="text-base font-semibold">Čistý zisk po zdanení</span>
                      <span className={`text-xl font-bold ${calcResult.totalProfitAfterTax >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {calcResult.totalProfitAfterTax >= 0 ? '+' : ''}{formatEUR(calcResult.totalProfitAfterTax)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action: add to portfolio */}
                <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-5 border-t border-zinc-200/60 dark:border-zinc-800/60">
                  <div>
                    <p className="text-sm font-medium">Páči sa ti to?</p>
                    <p className="text-xs text-zinc-500">Pridaj investíciu do svojho portfólia ako nehnuteľnosť.</p>
                  </div>
                  <Button onClick={addCalcAsProperty}>
                    <Plus className="w-3.5 h-3.5" />
                    Pridať do portfólia
                  </Button>
                </div>
              </Card>

              {/* Comparison vs alternatives */}
              <Card className="p-6">
                <h3 className="text-base font-semibold tracking-tight mb-1">Porovnanie s alternatívami</h3>
                <p className="text-xs text-zinc-500 mb-5">
                  Čo by si dostal/a s rovnakou hotovosťou ({formatEUR(calcResult.cashInvested)}) inde?
                </p>
                <div className="space-y-2">
                  {[
                    { name: 'Táto investícia', rate: calcResult.annualizedReturn, color: '#3b82f6', highlight: true },
                    { name: 'ETF (S&P 500 priemer)', rate: 7.5, color: '#10b981' },
                    { name: 'Bond/dlhopisy', rate: 4.5, color: '#a78bfa' },
                    { name: 'Sporiaci účet', rate: 2.5, color: '#f59e0b' },
                    { name: 'Inflácia (znehodnotenie)', rate: -(data.settings.inflationRate || 3), color: '#ef4444' }
                  ].map((alt) => {
                    const futureValue = calcResult.cashInvested * Math.pow(1 + alt.rate / 100, calcParams.sellAfterYears);
                    const profit = futureValue - calcResult.cashInvested;
                    const maxBar = 25;
                    const barWidth = Math.max(2, Math.min(100, ((alt.rate + 5) / maxBar) * 100));
                    return (
                      <div
                        key={alt.name}
                        className={`p-3 rounded-2xl ${alt.highlight ? 'bg-blue-500/5 border border-blue-500/20' : 'bg-zinc-50/50 dark:bg-zinc-900/40'}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: alt.color }} />
                            <span className={`text-sm ${alt.highlight ? 'font-semibold' : ''}`}>{alt.name}</span>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-semibold ${alt.rate >= 0 ? '' : 'text-red-500'}`}>{alt.rate.toFixed(1)}%/r</p>
                            <p className="text-[10px] text-zinc-500">→ {formatEUR(futureValue)} ({profit >= 0 ? '+' : ''}{formatEUR(profit)})</p>
                          </div>
                        </div>
                        <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${barWidth}%` }}
                            transition={{ duration: 0.6 }}
                            className="h-full rounded-full"
                            style={{ background: alt.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          )}

          {/* GOALS */}
          {activeTab === 'goals' && (
            <motion.div
              key="goals"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold tracking-tight">Finančné ciele</h3>
                <p className="text-xs text-zinc-500">Reálny pokrok podľa tvojej aktuálnej čistej hodnoty</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                {/* FI Card */}
                <motion.div
                  whileHover={{ y: -2 }}
                  className="relative rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white p-6 overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                  <div className="relative">
                    <Target className="w-5 h-5 mb-3 opacity-80" />
                    <p className="text-xs opacity-80 mb-1">Finančná nezávislosť (FIRE)</p>
                    <p className="text-xs opacity-60 mb-3">{formatEUR(fiTarget)} = 25× ročné výdavky</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-4xl font-semibold tracking-tighter">
                        {Math.min(100, fiTarget > 0 ? (metrics.netWorth / fiTarget) * 100 : 0).toFixed(0)}%
                      </h2>
                      <span className="text-sm opacity-80">dosiahnuté</span>
                    </div>
                    <p className="text-xs opacity-70 mt-2">
                      {hideValues ? '•••' : formatEUR(metrics.netWorth)} z {hideValues ? '•••' : formatEUR(fiTarget)}
                    </p>
                    <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, fiTarget > 0 ? (metrics.netWorth / fiTarget) * 100 : 0)}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-white rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>

                {/* Custom goal */}
                <motion.div
                  whileHover={{ y: -2 }}
                  className="relative rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                  <div className="relative">
                    <Sparkles className="w-5 h-5 mb-3 opacity-80" />
                    <p className="text-xs opacity-80 mb-1">Vlastný cieľ</p>
                    <p className="text-xs opacity-60 mb-3">{formatEUR(data.settings.customGoal)}</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-4xl font-semibold tracking-tighter">
                        {Math.min(100, data.settings.customGoal > 0 ? (metrics.netWorth / data.settings.customGoal) * 100 : 0).toFixed(0)}%
                      </h2>
                      <span className="text-sm opacity-80">dosiahnuté</span>
                    </div>
                    <p className="text-xs opacity-70 mt-2">
                      {hideValues ? '•••' : formatEUR(metrics.netWorth)} z {hideValues ? '•••' : formatEUR(data.settings.customGoal)}
                    </p>
                    <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, data.settings.customGoal > 0 ? (metrics.netWorth / data.settings.customGoal) * 100 : 0)}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-white rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Milestones - progress only, no fake year predictions */}
              <Card className="p-6 mb-6">
                <h3 className="text-base font-semibold tracking-tight mb-1">Míľniky</h3>
                <p className="text-xs text-zinc-500 mb-5">Pokrok k jednotlivým sumám (reálny, podľa aktuálneho majetku)</p>
                <div className="space-y-3">
                  {[100000, 250000, 500000, 1000000].map(target => {
                    const reached = metrics.netWorth >= target;
                    const pct = Math.min(100, (metrics.netWorth / target) * 100);
                    return (
                      <div key={target} className="p-3 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/40">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${reached ? 'bg-emerald-500/15 text-emerald-600' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}>
                              {reached ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{formatEUR(target)}</p>
                              <p className="text-[10px] text-zinc-500">{reached ? 'Dosiahnuté' : `${pct.toFixed(0)}% splnené`}</p>
                            </div>
                          </div>
                          {reached && <span className="text-xs font-medium text-emerald-600">Hotovo ✓</span>}
                        </div>
                        <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${reached ? 'bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-600'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-zinc-400 mt-4">
                  Zámerne neukazujem „za koľko rokov" — to by bol len odhad. Tu vidíš reálny pokrok podľa toho, čo naozaj máš.
                </p>
              </Card>

              {/* Recommendations */}
              <Card className="p-6">
                <h3 className="text-base font-semibold tracking-tight mb-1">Odporúčania</h3>
                <p className="text-xs text-zinc-500 mb-5">Na základe vášho profilu</p>
                <div className="space-y-3">
                  {metrics.emergencyMonths < 3 && (
                    <div className="flex items-start gap-3 p-3 rounded-2xl bg-amber-500/10">
                      <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">Nízka rezerva</p>
                        <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                          Vaša rezerva pokrýva iba {metrics.emergencyMonths.toFixed(1)} mesiacov. Odporúča sa minimálne 6 mesiacov.
                        </p>
                      </div>
                    </div>
                  )}
                  {metrics.leverageRatio > 60 && (
                    <div className="flex items-start gap-3 p-3 rounded-2xl bg-red-500/10">
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-red-900 dark:text-red-200">Vysoká páka</p>
                        <p className="text-xs text-red-800/80 dark:text-red-300/80 mt-0.5">
                          Dlhy tvoria {metrics.leverageRatio.toFixed(0)}% aktív. Zvážte rýchlejšie splácanie.
                        </p>
                      </div>
                    </div>
                  )}
                  {metrics.diversification < 40 && metrics.totalAssets > 1000 && (
                    <div className="flex items-start gap-3 p-3 rounded-2xl bg-blue-500/10">
                      <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-200">Nízka diverzifikácia</p>
                        <p className="text-xs text-blue-800/80 dark:text-blue-300/80 mt-0.5">
                          Portfólio je sústredené v jednej triede aktív. Zvážte diverzifikáciu.
                        </p>
                      </div>
                    </div>
                  )}
                  {metrics.monthlyCashflow < 0 && (
                    <div className="flex items-start gap-3 p-3 rounded-2xl bg-red-500/10">
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-red-900 dark:text-red-200">Negatívny cashflow</p>
                        <p className="text-xs text-red-800/80 dark:text-red-300/80 mt-0.5">
                          Mesačný cashflow je {formatEUR(metrics.monthlyCashflow)}. Zvýšte príjmy alebo znížte výdavky.
                        </p>
                      </div>
                    </div>
                  )}
                  {metrics.emergencyMonths >= 6 && metrics.leverageRatio < 50 && metrics.diversification >= 50 && metrics.monthlyCashflow > 0 && (
                    <div className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-500/10">
                      <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">Skvelý stav portfólia</p>
                        <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                          Dostatočná rezerva, zdravá páka, diverzifikované portfólio a kladný cashflow.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 pt-6 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500"
          >
            <p>Dáta sú uložené lokálne v prehliadači · Auto-save aktívny</p>
            <div className="flex items-center gap-2">
              <Save className="w-3 h-3" />
              <span>Posledná zmena: práve teraz</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
