import {
  Building2,
  UserCheck,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const iconMap = {
  beneficiary: <UserCheck className="mx-auto mb-4 opacity-50" size={40} />,
  delegate: <MessageSquare className="mx-auto mb-4 opacity-50" size={40} />,
  association: <Building2 className="mx-auto mb-4 opacity-50" size={40} />,
  admin: <ShieldCheck className="mx-auto mb-4 opacity-50" size={40} />,
};

const JoinUs = () => {

  const navigate = useNavigate();

  const [joinData, setJoinData] = useState({
    title: '',
    subtitle: '',
    roles: [],
  });

  useEffect(() => {

    // API CALL
    // axios.get('/api/public/join-us')

    setJoinData({
      title: 'انضم إلى مجتمعنا',

      subtitle:
        'اختر الدور الذي يناسبك للمشاركة في إيصال الدعم',

      roles: [
        {
          id: 1,
          type: 'beneficiary',
          title: 'مستفيد',
          description:
            'قدّم طلبات المساعدة وتتبع حالتها وسجل الاستفادة الخاص بك.',
          route: '/login',
          featured: true,
          featuredLabel: 'الأكثر طلباً',
        },

        {
          id: 2,
          type: 'delegate',
          title: 'مندوب',
          description:
            'تحقق ميدانياً من الحالات وشارك في توزيع المساعدات وإغلاق التقارير.',
          route: '/login/delegate-verify',
        },

        {
          id: 3,
          type: 'association',
          title: 'مؤسسة',
          description:
            'أدر المشاريع والحملات والمندوبين وتابع أثر المساعدات.',
          route: '/associations/login',
        },

        {
          id: 4,
          type: 'admin',
          title: 'أدمن',
          description:
            'إدارة النظام ومراجعة الطلبات والصلاحيات.',
          route: '/admin/login',
        },
      ],
    });

  }, []);

  return (
    <section
      id="join"
      className="py-20 px-4 bg-gray-50"
      dir="rtl"
    >

      <h2 className="text-3xl font-bold text-center mb-2">
        {joinData.title}
      </h2>

      <p className="text-center text-gray-500 mb-12">
        {joinData.subtitle}
      </p>

      <div className="max-w-4xl mx-auto flex flex-col items-center gap-6">

        
        {joinData.roles
          .filter((role) => role.type === 'beneficiary')
          .map((role) => (
            <div
              key={role.id}
              onClick={() => navigate(role.route)}
              className="relative border-4 border-[#d4f00d] bg-[#004d3f] text-white p-8 rounded-xl text-center w-72 cursor-pointer hover:opacity-90 transition"
            >

              {role.featured && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#d4f00d] text-black px-4 py-1 rounded-full text-xs font-bold">
                  {role.featuredLabel}
                </span>
              )}

              {iconMap[role.type]}

              <h3 className="text-xl font-bold mb-2">
                {role.title}
              </h3>

              <p className="text-sm opacity-80">
                {role.description}
              </p>

            </div>
          ))}

        
        <div className="flex gap-6 w-full justify-center flex-wrap">

          {joinData.roles
            .filter(
              (role) =>
                role.type === 'delegate' ||
                role.type === 'association'
            )
            .map((role) => (
              <div
                key={role.id}
                onClick={() => navigate(role.route)}
                className="bg-[#004d3f] text-white p-8 rounded-xl text-center w-72 cursor-pointer hover:opacity-90 transition"
              >

                {iconMap[role.type]}

                <h3 className="text-xl font-bold mb-2">
                  {role.title}
                </h3>

                <p className="text-sm opacity-80">
                  {role.description}
                </p>

              </div>
            ))}

        </div>

        
        {joinData.roles
          .filter((role) => role.type === 'admin')
          .map((role) => (
            <div
              key={role.id}
              onClick={() => navigate(role.route)}
              className="bg-[#004d3f] text-white p-8 rounded-xl text-center w-72 cursor-pointer hover:opacity-90 transition"
            >

              {iconMap[role.type]}

              <h3 className="text-xl font-bold mb-2">
                {role.title}
              </h3>

              <p className="text-sm opacity-80">
                {role.description}
              </p>

            </div>
          ))}

      </div>
    </section>
  );
};

export default JoinUs;
