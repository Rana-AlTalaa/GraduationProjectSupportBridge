import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogIn } from "lucide-react";
import api from "../lib/api";
import { getHomeForRole, getSession } from "../lib/auth";

import logo from "../assets/lego.png";

const defaultLinks = [
  {
    id: 1,
    title: "الرئيسية",
    path: "/",
    type: "page",
  },
  {
    id: 2,
    title: "الأسئلة الشائعة",
    path: "/faq",
    type: "faq",
  },
  {
    id: 3,
    title: "الدعم الفني",
    path: "/contact",
    type: "page",
  },
];

const orderedLinks = (links = defaultLinks) => {
  const order = ["الدعم الفني", "الأسئلة الشائعة", "الرئيسية"];

  return [...links].sort((a, b) => {
    const aIndex = order.indexOf(a.title);
    const bIndex = order.indexOf(b.title);

    return (
      (aIndex === -1 ? order.length : aIndex) -
      (bIndex === -1 ? order.length : bIndex)
    );
  });
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const [activeLink, setActiveLink] = useState("الرئيسية");

  const [navbarData, setNavbarData] = useState({
    siteName: "جسر الدعم",

    logo: logo,

    links: orderedLinks(defaultLinks),
  });

  const [user, setUser] = useState(null);

  useEffect(() => {
    if (location.pathname === "/") {
      setActiveLink("الرئيسية");
    }

    if (location.pathname === "/contact") {
      setActiveLink("الدعم الفني");
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchNavbar = async () => {
      try {
        const res = await api.get("/public/navbar");

        if (res.data) {
          setNavbarData({
            siteName: res.data.siteName || "جسر الدعم",

            logo: res.data.logo || logo,

            links: orderedLinks(
              res.data.links?.length > 0 ? res.data.links : defaultLinks,
            ),
          });
        }
      } catch (error) {
        console.log(error);

      }
    };

    fetchNavbar();
  }, []);

  useEffect(() => {
    const { token, user: sessionUser } = getSession();

    if (!token) return;

    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");

        setUser(res.data.user);
      } catch (error) {
        console.log(error);
        setUser(sessionUser);
      }
    };

    fetchUser();
  }, []);

  const scrollToFaq = () => {
    navigate("/");

    setTimeout(() => {
      document.getElementById("faq")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  const handleLinkClick = (link) => {
    setMenuOpen(false);

    setActiveLink(link.title);

    if (link.type === "faq") {
      scrollToFaq();
      return;
    }

    navigate(link.path);
  };

  return (
    <>
      <nav
        className="flex items-center justify-between px-4 md:px-10 py-3 md:py-4 bg-white sticky top-0 z-50 shadow-sm relative"
        dir="ltr"
      >
        
        <div className="flex items-center gap-2">
          {!user ? (
            <button
              onClick={() => {
                navigate("/");

                setTimeout(() => {
                  document.getElementById("join")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }, 100);
              }}
              className="bg-[#44b39d] text-white px-3 md:px-5 py-2 rounded-lg flex items-center gap-2 hover:bg-[#389482] transition text-sm md:text-base font-bold"
            >
              <LogIn size={16} />
              تسجيل دخول
            </button>
          ) : (
            <button
              onClick={() =>
                navigate(
                  user.dashboard ||
                    getHomeForRole(user.role) ||
                    "/beneficiary/home",
                )
              }
              className="bg-[#44b39d] text-white px-3 md:px-5 py-2 rounded-lg hover:bg-[#389482] transition text-sm md:text-base font-bold"
            >
              لوحة التحكم
            </button>
          )}
        </div>

        
        <div className="hidden md:flex gap-6 lg:gap-8 text-gray-600 font-medium absolute left-1/2 -translate-x-1/2">
          {navbarData.links.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link)}
              className={`cursor-pointer text-sm lg:text-base transition pb-1 ${
                activeLink === link.title
                  ? "text-[#005c4b] font-bold border-b-2 border-[#005c4b]"
                  : "hover:text-[#005c4b]"
              }`}
            >
              {link.title}
            </button>
          ))}
        </div>

        
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => {
            navigate("/");
            setActiveLink("الرئيسية");
          }}
        >
          <span className="text-[#005c4b] font-bold text-lg md:text-xl">
            {navbarData.siteName}
          </span>

          <div className="w-8 h-8 md:w-10 md:h-10 overflow-hidden">
            <img
              src={navbarData.logo}
              alt="logo"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        
        <button className="md:hidden" onClick={() => setMenuOpen(true)}>
          <Menu size={22} className="text-gray-700" />
        </button>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" dir="rtl">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />

          <div className="relative w-64 bg-[#005c4b] text-white h-full flex flex-col z-10 p-6">
            <button
              className="absolute top-4 left-4 text-white/70 hover:text-white"
              onClick={() => setMenuOpen(false)}
            >
              <X size={22} />
            </button>

            <div className="mt-12 space-y-6">
              {navbarData.links.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link)}
                  className={`block text-base font-medium cursor-pointer transition ${
                    activeLink === link.title
                      ? "text-[#d4f00d]"
                      : "text-white hover:opacity-80"
                  }`}
                >
                  {link.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
