import SectionTitle from './SectionTitle';
import { useLang } from '../i18n';

const COUNTRIES = ['de', 'ca', 'za', 'jp', 'ru', 'pl', 'es', 'it'] as const;

export default function TourStack() {
  const { t } = useLang();
  return (
    <section id="tours" className="section" aria-label={t('tours.title')}>
      <div className="wrap">
        <SectionTitle i18nKey="tours.title" />
        <div className="tours-list">
          {COUNTRIES.map((code, i) => (
            <div className="tour-row" key={code}>
              <span className="tour-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="tour-country">{t(`country.${code}`)}</h3>
              <span className="tour-tag">TOUR ARCHIVE</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
