import SectionTitle from './SectionTitle';
import { useLang } from '../i18n';

const COUNTRIES = [
  { code: 'de', region: 'EUROPE', city: 'BERLIN / FRANKFURT' },
  { code: 'ca', region: 'AMERICA', city: 'TORONTO / MONTREAL' },
  { code: 'za', region: 'AFRICA', city: 'CAPE TOWN' },
  { code: 'jp', region: 'ASIA', city: 'TOKYO / OSAKA' },
  { code: 'ru', region: 'EAST', city: 'MOSCOW / SPB' },
  { code: 'pl', region: 'EUROPE', city: 'WARSAW' },
  { code: 'es', region: 'EUROPE', city: 'IBIZA / BARCELONA' },
  { code: 'it', region: 'EUROPE', city: 'MILAN / ROME' },
] as const;

export default function TourStack() {
  const { t } = useLang();
  return (
    <section id="tours" className="section" aria-label={t('tours.title')}>
      <div className="wrap">
        <SectionTitle i18nKey="tours.title" />
        <div className="tours-grid">
          {COUNTRIES.map((item, i) => (
            <div className="tour-card" key={item.code}>
              <div className="tour-card-header">
                <span className="tour-num">[{String(i + 1).padStart(2, '0')}]</span>
                <span className="tour-region">{item.region}</span>
              </div>
              <h3 className="tour-country">{t(`country.${item.code}`)}</h3>
              <div className="tour-card-footer">
                <span className="tour-city">{item.city}</span>
                <span className="tour-tag">STAGE / ARCHIVE</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
