'use client';

/**
 * Pricing card component
 */

interface PricingCardProps {
  name: string;
  price: number;
  description: string;
  features: string[];
  highlighted?: boolean;
  buttonText?: string;
}

export function PricingCard({
  name,
  price,
  description,
  features,
  highlighted = false,
  buttonText = 'Choose Plan',
}: PricingCardProps) {
  return (
    <div
      className={`relative rounded-lg p-8 transition ${
        highlighted
          ? 'bg-indigo-600 text-white shadow-lg scale-105'
          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
      }`}
    >
      {highlighted && (
        <div className="absolute top-4 right-4 bg-yellow-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">
          POPULAR
        </div>
      )}

      <h3 className="text-xl font-bold mb-2">{name}</h3>
      <p className={`text-sm mb-6 ${highlighted ? 'text-indigo-100' : 'text-slate-600 dark:text-slate-400'}`}>
        {description}
      </p>

      <div className="mb-6">
        <span className="text-4xl font-bold">${price}</span>
        <span className={`text-sm ${highlighted ? 'text-indigo-100' : 'text-slate-600 dark:text-slate-400'}`}>
          /month
        </span>
      </div>

      <button
        className={`w-full py-2 rounded-lg font-medium mb-6 transition ${
          highlighted
            ? 'bg-white text-indigo-600 hover:bg-slate-100'
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {buttonText}
      </button>

      <ul className="space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3 text-sm">
            <span className="text-green-500 font-bold">✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
