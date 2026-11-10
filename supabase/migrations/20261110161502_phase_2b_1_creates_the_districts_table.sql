-- ============================================================
-- Phase 2B (1): districts + localities (seeded from directory.ts)
-- ============================================================

-- ── districts ───────────────────────────────────────────────
CREATE TABLE public.districts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.districts TO anon;
GRANT SELECT ON public.districts TO authenticated;
GRANT ALL ON public.districts TO service_role;

ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "districts public read" ON public.districts
  FOR SELECT TO anon USING (true);
CREATE POLICY "districts auth read" ON public.districts
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.districts (slug, name, sort_order) VALUES
('port-louis','Port Louis',1),
('pamplemousses','Pamplemousses',2),
('riviere-du-rempart','Rivière du Rempart',3),
('flacq','Flacq',4),
('moka','Moka',5),
('plaines-wilhems','Plaines Wilhems',6),
('grand-port','Grand Port',7),
('savanne','Savanne',8),
('black-river','Black River',9);

-- ── localities ──────────────────────────────────────────────
CREATE TABLE public.localities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  district_slug text NOT NULL REFERENCES public.districts(slug) ON DELETE CASCADE,
  name text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slug, district_slug)
);

GRANT SELECT ON public.localities TO anon;
GRANT SELECT ON public.localities TO authenticated;
GRANT ALL ON public.localities TO service_role;

ALTER TABLE public.localities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "localities public read" ON public.localities
  FOR SELECT TO anon USING (true);
CREATE POLICY "localities auth read" ON public.localities
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.localities (slug, district_slug, name, sort_order) VALUES
-- Port Louis
('port-louis','port-louis','Port Louis',1),
('pailles','port-louis','Pailles',2),
('roche-terre','port-louis','Roche Terre',3),
('belle-rose','port-louis','Belle Rose',4),
('cassis','port-louis','Cassis',5),
('plaine-verte','port-louis','Plaine Verte',6),
('tranquebar','port-louis','Tranquebar',7),
('vallee-pitot','port-louis','Vallée Pitot',8),
-- Pamplemousses
('pamplemousses','pamplemousses','Pamplemousses',1),
('goodlands','pamplemousses','Goodlands',2),
('grand-baie','pamplemousses','Grand Baie',3),
('cap-malheureux','pamplemousses','Cap Malheureux',4),
('trou-aux-biches','pamplemousses','Trou aux Biches',5),
('mont-choisy','pamplemousses','Mont Choisy',6),
('grand-gaube','pamplemousses','Grand Gaube',7),
('pointe-aux-piments','pamplemousses','Pointe aux Piments',8),
('albion','pamplemousses','Albion',9),
('triolet','pamplemousses','Triolet',10),
('baie-du-tombeau','pamplemousses','Baie du Tombeau',11),
('fond-du-sac','pamplemousses','Fond du Sac',12),
('notre-dame','pamplemousses','Notre Dame',13),
('calebasses','pamplemousses','Calebasses',14),
('creve-coeur','pamplemousses','Crève Cœur',15),
('le-hochet','pamplemousses','Le Hochet',16),
('plaine-des-papayes','pamplemousses','Plaine des Papayes',17),
('ville-bague','pamplemousses','Ville Bague',18),
('petit-raffray','pamplemousses','Petit Raffray',19),
('abercrombie','pamplemousses','Abercrombie',20),
('congomah','pamplemousses','Congomah',21),
-- Rivière du Rempart
('riviere-du-rempart','riviere-du-rempart','Rivière du Rempart',1),
('mapou','riviere-du-rempart','Mapou',2),
('roches-noires','riviere-du-rempart','Roches Noires',3),
('lavenir','riviere-du-rempart','Lavenir',4),
('esperance-trebuchet','riviere-du-rempart','Espérance Trébuchet',5),
('depinay','riviere-du-rempart','Depinay',6),
('belle-vue-maurel','riviere-du-rempart','Belle Vue Maurel',7),
('piton','riviere-du-rempart','Piton',8),
('camp-diable','riviere-du-rempart','Camp Diable',9),
('queen-victoria','riviere-du-rempart','Queen Victoria',10),
('camp-ithier','riviere-du-rempart','Camp Ithier',11),
('olivia','riviere-du-rempart','Olivia',12),
('bois-des-amourettes','riviere-du-rempart','Bois des Amourettes',13),
-- Flacq
('centre-de-flacq','flacq','Centre de Flacq',1),
('poste-de-flacq','flacq','Poste de Flacq',2),
('belle-mare','flacq','Belle Mare',3),
('quatre-cocos','flacq','Quatre Cocos',4),
('camp-de-masque','flacq','Camp de Masque',5),
('camp-de-masque-pave','flacq','Camp de Masque Pavé',6),
('camp-thorel','flacq','Camp Thorel',7),
('seizieme-mille','flacq','Seizième Mille',8),
('laventure','flacq','Laventure',9),
('bon-accueil','flacq','Bon Accueil',10),
('bel-air-riviere-seche','flacq','Bel Air Rivière Sèche',11),
('ecroignard','flacq','Écroignard',12),
('grande-retraite','flacq','Grande Retraite',13),
('quatre-soeurs','flacq','Quatre Sœurs',14),
('deux-fers','flacq','Deux Fers',15),
('brisee-verdiere','flacq','Brisée Verdière',16),
('mdine-camp-de-masque','flacq','Mdine Camp de Masque',17),
('plaine-des-roches','flacq','Plaine des Roches',18),
('saint-julien-dhotman','flacq','Saint Julien d''Hotman',19),
('petit-bel-air','flacq','Petit Bel Air',20),
('grand-sable','flacq','Grand Sable',21),
-- Moka
('moka','moka','Moka',1),
('saint-pierre','moka','Saint Pierre',2),
('camp-thorel','moka','Camp Thorel',3),
('providence','moka','Providence',4),
('highlands','moka','Highlands',5),
('helvetia','moka','Helvetia',6),
('montagne-blanche','moka','Montagne Blanche',7),
('dagotiere','moka','Dagotière',8),
('eau-coulee','moka','Eau Coulée',9),
('quartier-militaire','moka','Quartier Militaire',10),
('melrose','moka','Melrose',11),
('palma','moka','Palma',12),
('cottage','moka','Cottage',13),
-- Plaines Wilhems
('curepipe','plaines-wilhems','Curepipe',1),
('vacoas','plaines-wilhems','Vacoas',2),
('quatre-bornes','plaines-wilhems','Quatre Bornes',3),
('beau-bassin','plaines-wilhems','Beau Bassin',4),
('rose-hill','plaines-wilhems','Rose Hill',5),
('phoenix','plaines-wilhems','Phoenix',6),
('floreal','plaines-wilhems','Floréal',7),
('saint-jean','plaines-wilhems','Saint Jean',8),
('trianon','plaines-wilhems','Trianon',9),
('camp-fouquereaux','plaines-wilhems','Camp Fouquereaux',10),
('la-marie','plaines-wilhems','La Marie',11),
('surinam','plaines-wilhems','Surinam',12),
('solferino','plaines-wilhems','Solferino',13),
('montagne-longue','plaines-wilhems','Montagne Longue',14),
('la-laura-malenga','plaines-wilhems','La Laura Malenga',15),
('coromandel','plaines-wilhems','Coromandel',16),
('soreze','plaines-wilhems','Sorèze',17),
-- Grand Port
('mahebourg','grand-port','Mahébourg',1),
('rose-belle','grand-port','Rose Belle',2),
('plaine-magnien','grand-port','Plaine Magnien',3),
('surinam','grand-port','Surinam',4),
('nouvelle-france','grand-port','Nouvelle France',5),
('grand-sable','grand-port','Grand Sable',6),
('quatre-soeurs','grand-port','Quatre Sœurs',7),
('mare-dalbert','grand-port','Mare d''Albert',8),
('mare-la-chaux','grand-port','Mare la Chaux',9),
('mare-tabac','grand-port','Mare Tabac',10),
('bois-des-amourettes','grand-port','Bois des Amourettes',11),
('union-park','grand-port','Union Park',12),
('cluny','grand-port','Cluny',13),
('lescalier','grand-port','L''Escalier',14),
('bambous-virieux','grand-port','Bambous Virieux',15),
('esperance-trebuchet','grand-port','Espérance Trébuchet',16),
('vieux-grand-port','grand-port','Vieux Grand Port',17),
('dubreuil','grand-port','Dubreuil',18),
('ferney','grand-port','Ferney',19),
('camp-diable','grand-port','Camp Diable',20),
('grand-river-south-east','grand-port','Grand River South East',21),
('providence','grand-port','Providence',22),
('riviere-des-creoles','grand-port','Rivière des Créoles',23),
('bel-air-riviere-seche','grand-port','Bel Air Rivière Sèche',24),
-- Savanne
('souillac','savanne','Souillac',1),
('surinam','savanne','Surinam',2),
('saint-aubin','savanne','Saint Aubin',3),
('cluny','savanne','Cluny',4),
('riviere-des-anguilles','savanne','Rivière des Anguilles',5),
('grand-bois','savanne','Grand Bois',6),
('camp-diable','savanne','Camp Diable',7),
('chemin-grenier','savanne','Chemin Grenier',8),
('britannia','savanne','Britannia',9),
('bel-ombre','savanne','Bel Ombre',10),
('riviere-des-creoles','savanne','Rivière des Créoles',11),
('benares','savanne','Benares',12),
('bois-cheri','savanne','Bois Chéri',13),
('saint-hubert','savanne','Saint Hubert',14),
('baie-du-cap','savanne','Baie du Cap',15),
('tyack','savanne','Tyack',16),
('combo','savanne','Combo',17),
('riviere-du-poste','savanne','Rivière du Poste',18),
-- Black River
('flic-en-flac','black-river','Flic en Flac',1),
('tamarin','black-river','Tamarin',2),
('cascavelle','black-river','Cascavelle',3),
('case-noyale','black-river','Case Noyale',4),
('bel-ombre','black-river','Bel Ombre',5),
('le-morne','black-river','Le Morne',6),
('bambous','black-river','Bambous',7),
('gros-cailloux','black-river','Gros Cailloux',8),
('petite-riviere','black-river','Petite Rivière',9),
('albion','black-river','Albion',10),
('la-gaulette','black-river','La Gaulette',11),
('richelieu','black-river','Richelieu',12),
('chamarel','black-river','Chamarel',13),
('grande-riviere-noire','black-river','Grande Rivière Noire',14),
('les-salines','black-river','Les Salines',15);