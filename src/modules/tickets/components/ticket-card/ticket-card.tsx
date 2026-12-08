import { LOCALE_TAGS, useLocale } from '@/shared/i18n';
import type { TicketTier } from '../../model/ticket-tiers';
import styles from './ticket-card.module.scss';

type TicketCardProps = {
  tier: TicketTier;
  featuredBadge: string;
  saleBadge: string;
  salePriceLabel: (price: string, oldPrice: string) => string;
};

function formatPrice(priceKzt: number, localeTag: string): string {
  return new Intl.NumberFormat(localeTag, {
    style: 'currency',
    currency: 'KZT',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(priceKzt);
}

function SnowflakeMark() {
  return (
    <svg className={styles.saleIcon} viewBox='0 0 24 24' aria-hidden='true'>
      <path d='M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 5l-2.5-2.5M12 5l2.5-2.5M12 19l-2.5 2.5M12 19l2.5 2.5' />
    </svg>
  );
}

export function TicketCard({ tier, featuredBadge, saleBadge, salePriceLabel }: TicketCardProps) {
  const locale = useLocale();
  const localeTag = LOCALE_TAGS[locale];
  const price = formatPrice(tier.priceKzt, localeTag);
  const oldPrice = tier.oldPriceKzt ? formatPrice(tier.oldPriceKzt, localeTag) : null;
  const discount = tier.oldPriceKzt ? Math.round((1 - tier.priceKzt / tier.oldPriceKzt) * 100) : 0;

  return (
    <article className={styles.card} data-featured={Boolean(tier.isFeatured)}>
      {tier.isFeatured && <span className={styles.badge}>{featuredBadge}</span>}
      {oldPrice && (
        <span className={styles.sale}>
          <SnowflakeMark />
          {saleBadge}
        </span>
      )}
      <h3 className={styles.name}>{tier.name}</h3>
      {oldPrice ? (
        <p className={styles.prices} aria-label={salePriceLabel(price, oldPrice)}>
          <span className={styles.price} aria-hidden='true'>
            {price}
          </span>
          <s className={styles.oldPrice} aria-hidden='true'>
            {oldPrice}
          </s>
          <span className={styles.discount} aria-hidden='true'>
            −{discount}%
          </span>
        </p>
      ) : (
        <p className={styles.price}>{price}</p>
      )}
      <ul className={styles.perks}>
        {tier.perks.map((perk) => (
          <li key={perk} className={styles.perk}>
            <svg className={styles.check} viewBox='0 0 16 16' aria-hidden='true'>
              <path d='M3 8.5 6.5 12 13 4.5' fill='none' stroke='currentColor' strokeWidth='2' />
            </svg>
            {perk}
          </li>
        ))}
      </ul>
    </article>
  );
}
