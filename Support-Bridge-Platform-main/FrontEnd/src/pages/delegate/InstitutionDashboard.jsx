import { Mail, Phone, Globe, ThumbsUp } from 'lucide-react';
import { Outlet , useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../../lib/api';

const ContactCard = ({ icon, title, detail }) => (
  <div className="bg-[#005c4b] text-white px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 shadow-sm">
    <div className="text-right flex-1 min-w-0">
      <p className="text-[10px] opacity-80 mb-0.5">{title}</p>
      <p className="text-xs font-semibold truncate">{detail}</p>
    </div>
    <div className="bg-white/20 p-1.5 rounded-lg flex-shrink-0">
      {icon}
    </div>
  </div>
);

const ProjectCard = ({ title, date, status, progress }) => (
  <div className="bg-[#d7e1df] rounded-2xl p-4 flex items-center gap-4 shadow-sm">
    <div className="bg-[#005c4b] p-3 rounded-2xl flex-shrink-0">
      <ThumbsUp className="w-6 h-6 text-white" />
    </div>
    <div className="flex-1 text-right min-w-0">
      <h3 className="text-sm font-bold text-[#2c4441]">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{date}</p>

      <div className="mt-2 flex items-center gap-3">

        <span className="text-[#44b39d] font-bold text-xs whitespace-nowrap">
          {status}
        </span>

        <div className="flex-1 bg-white/60 h-2 rounded-full overflow-hidden">

          <div
            className="bg-[#005c4b] h-full rounded-full"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>

    </div>
  </div>
);

const StatCard = ({ title, value, borderColor }) => (
  <div className={`bg-[#d7e1df] p-3 rounded-2xl shadow-sm border-r-4 ${borderColor} flex flex-col items-center justify-center text-center`}>
    <p className="text-gray-600 text-xs mb-1">{title}</p>
    <p className="text-[#2c4441] text-sm font-bold">{value}</p>
  </div>
);

const InstitutionDashboard = () => {

  const navigate = useNavigate();

  
  const [institution, setInstitution] = useState({
    name: "",
    status: "",
    logo: "",
    contacts: [],
  });

  
  const [projects, setProjects] = useState([]);

  
  const [stats, setStats] = useState([]);

  /* API */
  useEffect(() => {

    api.get('/representative/institution')
      .then((response) => {
        setInstitution(response.data.institution);
        setProjects(response.data.projects);
        setStats(response.data.stats);
      })
      .catch((error) => console.error(error));

  }, []);

  return (
    <div className="bg-[#f3f4f6] font-sans flex flex-col" dir="rtl">

      <main className="flex-1 p-5 max-w-3xl mx-auto w-full">

        {/* Top Section */}
        <div className="grid grid-cols-2 gap-4 mb-8 items-stretch">

          {/* Profile Card — RIGHT */}
          <div className="bg-[#d7e1df] rounded-2xl p-4 flex flex-col justify-between shadow-sm">

            {/* Logo + name */}
            <div className="flex-1 flex flex-col justify-end">

              <div className="flex items-end justify-between gap-3">

                {/* Logo */}
                <div className="w-16 h-16 rounded-full border-2 border-red-500 overflow-hidden bg-white flex items-center justify-center flex-shrink-0">

                  <img
                    src={institution.logo}
                    alt={institution.name}
                    className="w-full h-full object-contain"
                  />

                </div>

                {/* Name */}
                <div className="text-right flex-1">

                  <h2 className="text-base font-bold text-[#1a2e2b] leading-snug">
                    {institution.name}
                  </h2>

                  <a
                    href="#"
                    className="text-[#f59e0b] text-xs font-bold underline mt-1 block"
                  >
                    {institution.status}
                  </a>

                </div>

              </div>

            </div>

            {/* Button */}
            <div className="flex justify-end mt-4">

              <button
                onClick={() => navigate('/delegate/notifications')}
                className="bg-[#44b39d] hover:bg-[#259181] text-white px-5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                مراسلة
              </button>

            </div>

          </div>

          {/* Contact Cards — LEFT */}
          <div className="flex flex-col gap-2 justify-between">

            {institution.contacts.map((contact) => (

              <ContactCard
                key={contact.id}

                icon={
                  contact.type === "mail" ? (
                    <Mail className="w-4 h-4" />
                  ) : contact.type === "phone" ? (
                    <Phone className="w-4 h-4" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )
                }

                title={contact.title}
                detail={contact.detail}
              />

            ))}

          </div>

        </div>

        {/* Projects Section */}
        <section className="mb-8">

          <h2 className="text-xl font-bold text-[#1f2937] mb-4 text-right">
            المشاريع المشتركة
          </h2>

          <div className="space-y-3">

            {projects.map((project) => (

              <ProjectCard
                key={project.id}
                title={project.title}
                date={project.date}
                status={project.status}
                progress={project.progress}
              />

            ))}

          </div>

        </section>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-3">

          {stats.map((stat) => (

            <StatCard
              key={stat.id}
              title={stat.title}
              value={stat.value}
              borderColor={stat.borderColor}
            />

          ))}

        </div>

      </main>

      <Outlet />

    </div>
  );
};

export default InstitutionDashboard;
