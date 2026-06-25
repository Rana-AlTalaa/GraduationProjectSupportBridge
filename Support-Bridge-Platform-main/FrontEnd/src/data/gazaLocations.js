export const gazaCityOptions = [
  { id: 1, value: 'gaza', label: 'غزة' },
  { id: 2, value: 'north_gaza', label: 'شمال غزة' },
  { id: 3, value: 'middle_area', label: 'الوسطى' },
  { id: 4, value: 'khan_younis', label: 'خانيونس' },
  { id: 5, value: 'rafah', label: 'رفح' },
];

export const gazaDistrictsByCity = {
  gaza: [
    'الشجاعية',
    'التفاح',
    'الرمال',
    'النصر',
    'الدرج',
    'الصبرة',
    'تل الهوى',
    'الشيخ رضوان',
    'الزيتون',
    'الشيخ عجلين',
    'مخيم الشاطئ',
  ],
  north_gaza: [
    'بيت حانون',
    'بيت لاهيا',
    'جباليا',
    'مخيم جباليا',
    'أم النصر',
    'القرية البدوية',
  ],
  middle_area: [
    'دير البلح',
    'النصيرات',
    'البريج',
    'المغازي',
    'الزوايدة',
    'وادي السلقا',
    'جحر الديك',
  ],
  khan_younis: [
    'خان يونس',
    'بني سهيلا',
    'عبسان الكبيرة',
    'عبسان الجديدة',
    'القرارة',
    'خزاعة',
    'الفخاري',
    'قيزان النجار',
    'المواصي',
  ],
  rafah: [
    'رفح',
    'مخيم رفح',
    'الشوكة',
    'تل السلطان',
    'المواصي',
    'حي السلام',
    'حي الجنينة',
    'حي البرازيل',
    'مصبح',
  ],
};

export const allGazaDistrictOptions = Object.values(gazaDistrictsByCity)
  .flat()
  .filter((district, index, districts) => districts.indexOf(district) === index)
  .map((district, index) => ({
    id: index + 1,
    value: district,
    label: district,
  }));

export const districtsForCity = (city) =>
  (gazaDistrictsByCity[city] || []).map((district, index) => ({
    id: index + 1,
    value: district,
    label: district,
  }));

export const gazaRegionLabels = gazaCityOptions.map((city) => city.label);
