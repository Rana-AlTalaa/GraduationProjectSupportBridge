<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ArabicDemoDataSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $users = [
                'admin@support-bridge.local' => 'مدير المنصة',
                'association@support-bridge.local' => 'جمعية الإغاثة الفلسطينية',
                'education@support-bridge.local' => 'جمعية أمل للتعليم',
                'pending-association@support-bridge.local' => 'الجمعية الطبية قيد المراجعة',
                'suspended-association@support-bridge.local' => 'شبكة إيواء الشمال',
                'representative@support-bridge.local' => 'محمد - مندوب ميداني',
                'representative.south@support-bridge.local' => 'رنا - مندوبة المنطقة الجنوبية',
                'representative.education@support-bridge.local' => 'دانا - مندوبة التعليم',
                'representative.mobile@support-bridge.local' => 'باسل - مندوب العيادة المتنقلة',
                'beneficiary@support-bridge.local' => 'لينا محمد قديح',
                'ahmad.beneficiary@support-bridge.local' => 'أحمد سمير أبو ناصر',
                'mariam.beneficiary@support-bridge.local' => 'مريم عادل المصري',
                'omar.beneficiary@support-bridge.local' => 'عمر فادي دبور',
                'reem.beneficiary@support-bridge.local' => 'ريم قايد سيد',
                'yousef.beneficiary@support-bridge.local' => 'يوسف خالد بركة',
                'salma.beneficiary@support-bridge.local' => 'سلمى نضال حمدان',
            ];

            foreach ($users as $email => $name) {
                DB::table('users')->where('email', $email)->update(['name' => $name]);
            }

            $institutions = [
                'NGO-2026-001' => ['name' => 'جمعية الإغاثة الفلسطينية', 'city' => 'غزة', 'address' => 'تل الهوى، غزة'],
                'NGO-2026-003' => ['name' => 'جمعية أمل للتعليم', 'city' => 'خان يونس', 'address' => 'حي الأمل، خان يونس'],
                'NGO-2026-002' => ['name' => 'الجمعية الطبية قيد المراجعة', 'city' => 'رفح', 'address' => 'وسط مدينة رفح'],
                'NGO-2026-004' => ['name' => 'شبكة إيواء الشمال', 'city' => 'شمال غزة', 'address' => 'مخيم جباليا، شمال غزة'],
            ];

            foreach ($institutions as $license => $values) {
                DB::table('institutions')->where('license_number', $license)->update($values);
            }

            $beneficiaries = [
                '933794008' => ['full_name' => 'لينا محمد قديح', 'address' => 'تل الهوى، غزة', 'geographic_location' => 'غزة'],
                '788507878' => ['full_name' => 'أحمد سمير أبو ناصر', 'address' => 'حي الأمل، خان يونس', 'geographic_location' => 'خان يونس'],
                '444444444' => ['full_name' => 'مريم عادل المصري', 'address' => 'الشابورة، رفح', 'geographic_location' => 'رفح'],
                '555555555' => ['full_name' => 'عمر فادي دبور', 'address' => 'البركة، دير البلح', 'geographic_location' => 'دير البلح'],
                '666666666' => ['full_name' => 'ريم قايد سيد', 'address' => 'بني سهيلا، خان يونس', 'geographic_location' => 'خان يونس'],
                '777777777' => ['full_name' => 'يوسف خالد بركة', 'address' => 'الزيتون، غزة', 'geographic_location' => 'غزة'],
                '888888888' => ['full_name' => 'سلمى نضال حمدان', 'address' => 'مخيم جباليا، شمال غزة', 'geographic_location' => 'شمال غزة', 'rejection_reason' => 'الوثائق الداعمة لبيانات الأسرة غير مكتملة.'],
            ];

            foreach ($beneficiaries as $nationalId => $values) {
                DB::table('beneficiaries')->where('national_id', $nationalId)->update($values);
                DB::table('households')->where('code', 'HH-'.$nationalId)->update([
                    'address' => $values['address'],
                    'geographic_location' => $values['geographic_location'],
                ]);
            }

            $representatives = [
                'representative@support-bridge.local' => 'غزة',
                'representative.south@support-bridge.local' => 'رفح',
                'representative.education@support-bridge.local' => 'خان يونس',
                'representative.mobile@support-bridge.local' => 'دير البلح',
            ];

            foreach ($representatives as $email => $region) {
                $userId = DB::table('users')->where('email', $email)->value('id');
                if ($userId) {
                    DB::table('representatives')->where('user_id', $userId)->update(['region' => $region]);
                }
            }

            $familyMembers = [
                '555000001' => 'سارة أحمد قديح',
                '555000002' => 'محمود أحمد قديح',
                '555000003' => 'هدى خالد أبو ناصر',
                '555000004' => 'عمر أحمد أبو ناصر',
                '555000005' => 'يوسف عادل المصري',
                '555000006' => 'رشا عمر دبور',
                '555000007' => 'قايد سيد',
                '555000008' => 'مها يوسف بركة',
                '555000009' => 'نضال حمدان',
            ];

            foreach ($familyMembers as $nationalId => $name) {
                DB::table('family_members')->where('national_id', $nationalId)->update(['full_name' => $name]);
            }

            $projects = [
                'WINTER-2026-GAZA' => ['name' => 'مشروع إغاثة الشتاء 2026', 'description' => 'طرود غذائية وبطانيات وحقائب نظافة للأسر النازحة.', 'target_region' => 'غزة'],
                'SCHOOL-2026-KHAN' => ['name' => 'مشروع العودة إلى المدارس 2026', 'description' => 'حقائب مدرسية وزي مدرسي ومستلزمات تعليمية للأسر المعتمدة.', 'target_region' => 'خان يونس'],
                'CLINIC-2026-RAFAH' => ['name' => 'حملة العيادة الطبية المتنقلة', 'description' => 'رعاية صحية أولية وقسائم أدوية للحالات العاجلة.', 'target_region' => 'رفح'],
                'SHELTER-2026-NORTH' => ['name' => 'تقييم إصلاح المساكن', 'description' => 'تقييم أولي للمساكن وتسجيل الأسر الأكثر احتياجًا لأعمال الترميم.', 'target_region' => 'شمال غزة'],
            ];

            foreach ($projects as $code => $values) {
                DB::table('aid_projects')->where('code', $code)->update($values);
            }

            $appointmentLocations = [
                'Gaza main distribution point' => 'نقطة التوزيع الرئيسية في غزة',
                'Khan Younis school support center' => 'مركز دعم المدارس في خان يونس',
            ];

            foreach ($appointmentLocations as $current => $arabic) {
                DB::table('appointments')->where('location', $current)->update(['location' => $arabic]);
            }

            $notifications = [
                'Daily review queue updated' => ['تم تحديث قائمة المراجعة اليومية', 'تحتاج مؤسستان و3 سجلات لمستفيدين إلى مراجعة الإدارة.'],
                'Suspended institution alert' => ['تنبيه بشأن مؤسسة موقوفة', 'ما زالت شبكة إيواء الشمال موقوفة وتنتظر المتابعة.'],
                'Winter Relief list refreshed' => ['تم تحديث قائمة إغاثة الشتاء', 'تتضمن حملة الشتاء في غزة الآن مجموعات المستفيدين المعتمدين وقيد المراجعة.'],
                'Representative check-in' => ['متابعة المندوب', 'أكد محمد، المندوب الميداني، عمليتي تسليم يوم أمس.'],
                'School kits prepared' => ['تم تجهيز الحقائب المدرسية', 'تم إسناد أسرتين إلى حملة العودة إلى المدارس في خان يونس.'],
                'Clinic report received' => ['تم استلام تقرير العيادة', 'رفع باسل، مندوب العيادة المتنقلة، أحدث ملخص للحملة الميدانية.'],
                'Route updated' => ['تم تحديث المسار', 'يتضمن مسارك في غزة الآن لينا وعمر لتأكيد التسليم النهائي.'],
                'Distribution confirmed' => ['تم تأكيد التوزيع', 'تم قبول صورتَي إثبات لحملة إغاثة الشتاء.'],
                'School campaign reminder' => ['تذكير بحملة المدارس', 'لدى ريم موعد قادم بعد ثلاثة أيام.'],
                'Account ready' => ['الحساب جاهز', 'تم اعتماد ملفك وتسجيل آخر عملية تسليم لمساعدات الشتاء.'],
                'Appointment reminder' => ['تذكير بالموعد', 'احتفظ برمز الاستجابة السريعة جاهزًا لأي تحديثات مستقبلية على الموعد.'],
                'School support confirmed' => ['تم تأكيد الدعم المدرسي', 'أسرتك مدرجة ضمن حملة العودة إلى المدارس 2026.'],
                'Medical file reviewed' => ['تمت مراجعة الملف الطبي', 'قبل الفريق الميداني وثائق الدعم الطبي الخاصة بك.'],
            ];

            foreach ($notifications as $currentTitle => [$title, $body]) {
                DB::table('notifications')->where('title', $currentTitle)->update(['title' => $title, 'body' => $body]);
            }
            DB::table('platform_settings')->orderBy('id')->get()->each(function ($setting): void {
                $value = str_replace(['qr code', 'QR code', 'QR Code'], 'رمز الاستجابة السريعة', $setting->value);
                DB::table('platform_settings')->where('id', $setting->id)->update(['value' => $value]);
            });
        });
    }
}