import React, { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  ShoppingBag,
  ChevronDown,
  ArrowRight,
  Clock3,
  Star,
  Plus,
  Minus,
  X,
  Menu,
  Utensils,
  Bike,
  ShieldCheck,
  Heart,
  SlidersHorizontal,
  CheckCircle2,
  MapPinned,
  WifiOff,
} from "lucide-react";
import BrandLogo from "../components/BrandLogo";
import OfflineNotice from "../components/OfflineNotice";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import {
  HERO_MOBILE_SIZES,
  HERO_DESKTOP_SIZES,
  HERO_MOBILE_SRCSET,
  HERO_DESKTOP_SRCSET,
  HERO_SRC,
} from "../lib/heroImage";

const categories = ["All", "Rice", "Swallow", "Grills", "Fast food", "Drinks"];

function unsplashUrl(photo, width, height) {
  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&h=${height}&q=60`;
}

function unsplashSrcSet(photo, sizes) {
  return sizes
    .map(([width, height]) => `${unsplashUrl(photo, width, height)} ${width}w`)
    .join(", ");
}

function mealImage(photo) {
  return {
    src: unsplashUrl(photo, 800, 422),
    desktopSrcSet: unsplashSrcSet(photo, [
      [400, 211],
      [800, 422],
      [1080, 570],
    ]),
    mobileSrcSet: unsplashSrcSet(photo, [
      [400, 316],
      [600, 474],
      [800, 632],
    ]),
  };
}

const meals = [
  {
    id: 1,
    name: "Smoky party jollof",
    vendor: "Mama's Kitchen",
    category: "Rice",
    price: 2800,
    time: "25–35 min",
    rating: "4.8",
    image: mealImage("photo-1603133872878-684f208fb84b"),
    photo: "photo-1603133872878-684f208fb84b",
    tag: "Popular",
    available: true,
  },
  {
    id: 2,
    name: "Fried rice & chicken",
    vendor: "The Food Plug",
    category: "Rice",
    price: 3500,
    time: "30–40 min",
    rating: "4.7",
    image: mealImage("photo-1512058564366-18510be2db19"),
    photo: "photo-1512058564366-18510be2db19",
    tag: "Bestseller",
    available: true,
  },
  {
    id: 3,
    name: "Egusi soup & swallow",
    vendor: "Ada's Kitchen",
    category: "Swallow",
    price: 3200,
    time: "35–45 min",
    rating: "4.9",
    image: mealImage("photo-1547592180-85f173990554"),
    photo: "photo-1547592180-85f173990554",
    tag: "",
    available: true,
  },
  {
    id: 4,
    name: "Grilled chicken",
    vendor: "Grill House",
    category: "Grills",
    price: 4500,
    time: "25–35 min",
    rating: "4.6",
    image: mealImage("photo-1598103442097-8b74394b95c6"),
    photo: "photo-1598103442097-8b74394b95c6",
    tag: "Fresh off the grill",
    available: true,
  },
  {
    id: 5,
    name: "Beef shawarma",
    vendor: "Street Bites",
    category: "Fast food",
    price: 2500,
    time: "15–25 min",
    rating: "4.5",
    image: mealImage("photo-1529006557810-274b9b2fc783"),
    photo: "photo-1529006557810-274b9b2fc783",
    tag: "",
    available: true,
  },
  {
    id: 6,
    name: "Chilled zobo",
    vendor: "Fresh Sip",
    category: "Drinks",
    price: 900,
    time: "10–15 min",
    rating: "4.7",
    image: mealImage("photo-1544145945-f90425340c7e"),
    photo: "photo-1544145945-f90425340c7e",
    tag: "",
    available: true,
  },
];

const vendors = [
  {
    name: "Mama's Kitchen",
    area: "Ikenegbu",
    cuisine: "Local favourites",
    rating: "4.8",
    eta: "25–35 min",
    image: meals[0].image,
    count: "18 meals",
  },
  {
    name: "The Food Plug",
    area: "Wetheral",
    cuisine: "Rice & grills",
    rating: "4.7",
    eta: "30–40 min",
    image: meals[1].image,
    count: "12 meals",
  },
  {
    name: "Ada's Kitchen",
    area: "New Owerri",
    cuisine: "Homemade meals",
    rating: "4.9",
    eta: "35–45 min",
    image: meals[2].image,
    count: "15 meals",
  },
];

const money = (n) => `₦${n.toLocaleString("en-NG")}`;

const sectionKickerBase = "text-[9px] font-extrabold tracking-[1.7px]";
const sectionKicker = `${sectionKickerBase} text-brand-orange`;
const ratingClass =
  "flex items-center gap-1 whitespace-nowrap text-[10px] font-bold text-[#d68a2e]";
const metaSpanClass =
  "flex items-center gap-[5px] text-[9px] text-[#8d8178]";
const avatarClass =
  "-ml-[5px] grid h-[27px] w-[27px] place-items-center rounded-full border-2 border-brand-cream text-[9px] font-bold text-white";
const searchInputClass =
  "w-full border-0 bg-transparent px-0.5 py-px text-[12px] text-brand-ink outline-none";
const cardClass =
  "overflow-hidden rounded-[10px] border border-[#f0e8e0] bg-white [transition:.22s] hover:[transform:translateY(-4px)] hover:shadow-[0_15px_35px_#4b2a160e]";
const stepIconClass =
  "mb-[14px] mt-[19px] grid h-[47px] w-[47px] place-items-center rounded-[12px] bp600:h-10 bp600:w-10";
const cardMobileSizes = "(max-width: 710px) 46vw";
const cardDesktopSizes =
  "(max-width: 820px) 46vw, (max-width: 1180px) 30vw, 360px";

function Storefront() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Owerri");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [toastTone, setToastTone] = useState("success");
  const online = useOnlineStatus();

  const filteredMeals = useMemo(
    () =>
      meals.filter((meal) => {
        const matchesCategory =
          activeCategory === "All" || meal.category === activeCategory;
        const term = query.trim().toLowerCase();
        const matchesQuery =
          !term ||
          `${meal.name} ${meal.vendor} ${meal.category}`
            .toLowerCase()
            .includes(term);
        return matchesCategory && matchesQuery;
      }),
    [activeCategory, query],
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  function addToCart(meal) {
    setCart((current) => {
      const existing = current.find((item) => item.id === meal.id);
      if (existing)
        return current.map((item) =>
          item.id === meal.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      return [...current, { ...meal, quantity: 1 }];
    });
    setToastTone("success");
    setToast(`${meal.name} added to your order`);
    window.setTimeout(() => setToast(""), 2200);
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function checkoutDemo() {
    if (!online) {
      setToastTone("warning");
      setToast(
        "You're offline. No order or payment has been placed. Reconnect to continue.",
      );
      window.setTimeout(() => setToast(""), 4000);
      return;
    }

    setToastTone("success");
    setToast("Demo checkout — payment integration comes in a later milestone.");
    window.setTimeout(() => setToast(""), 3000);
  }

  return (
    <div className="app-shell overflow-hidden">
      <OfflineNotice variant="storefront" />
      <div className="top-strip flex h-[34px] items-center justify-between bg-brand-ink px-[max(calc((100vw_-_1180px)/2),5.5%)] text-[11px] tracking-[0.04em] text-[#f8e9dc] bp820:px-5 bp600:text-[9px]">
        <span>Good food, closer to you.</span>
        <span className="top-strip-right flex items-center gap-[7px] text-[#dfcabe] bp600:hidden">
          <ShieldCheck size={13} /> A better way to discover local food
        </span>
      </div>
      <header className="site-header mx-auto flex h-[86px] max-w-[1180px] items-center gap-[30px] px-6 bp1050:gap-[17px] bp820:h-[74px] bp600:gap-3 bp600:px-[17px]">
        <a
          className="brand flex shrink-0 items-center gap-[10px]"
          href="/"
          aria-label="Comida home"
        >
          <BrandLogo
            variant="light"
            className="storefront-logo w-[165px] max-w-none bp600:w-[125px]"
          />
        </a>
        <div className="location-select flex items-center gap-[9px] whitespace-nowrap border-l border-brand-line pl-[25px] text-brand-orange bp1050:pl-[15px] bp820:hidden">
          <MapPin size={17} />
          <span className="grid gap-[2px]">
            <small className="text-[8px] font-bold tracking-[1px] text-[#a3988e]">
              DELIVERING TO
            </small>
            <strong className="text-[12px] text-brand-ink">{location}</strong>
          </span>
          <ChevronDown size={15} />
        </div>
        <label className="header-search flex h-[43px] flex-1 items-center gap-[10px] rounded-[9px] border border-transparent bg-[#f6f0e9] px-[13px] text-[#958980] focus-within:border-[#e9a486] focus-within:bg-white bp820:max-w-[330px] bp600:hidden">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search meals, dishes or vendors..."
            className={searchInputClass}
          />
          <kbd className="whitespace-nowrap rounded-[4px] border border-[#ddd2c7] px-[5px] py-[3px] font-[monospace] text-[9px]">
            ⌘ K
          </kbd>
        </label>
        <nav
          className={`nav-links flex gap-[23px] whitespace-nowrap bp1050:gap-[13px] bp820:absolute bp820:left-[15px] bp820:right-[15px] bp820:top-[108px] bp820:z-[10] bp820:rounded-[9px] bp820:border bp820:border-brand-line bp820:bg-white bp820:p-[18px] bp820:shadow-[0_10px_30px_#30231e14] bp600:top-[101px] ${
            mobileMenu
              ? "open bp820:grid bp820:gap-[17px]"
              : "bp820:hidden"
          }`}
        >
          <a
            className="text-[11px] font-semibold text-[#75685f] hover:text-brand-orange"
            href="#discover"
            onClick={() => setMobileMenu(false)}
          >
            Discover
          </a>
          <a
            className="text-[11px] font-semibold text-[#75685f] hover:text-brand-orange"
            href="#vendors"
            onClick={() => setMobileMenu(false)}
          >
            Restaurants
          </a>
          <a
            className="text-[11px] font-semibold text-[#75685f] hover:text-brand-orange"
            href="#how"
            onClick={() => setMobileMenu(false)}
          >
            How it works
          </a>
        </nav>
        <button
          className="cart-button flex items-center gap-2 whitespace-nowrap rounded-lg border-0 bg-brand-ink px-[14px] py-3 text-[11px] font-bold text-white bp600:ml-auto bp600:px-[11px] bp600:py-[10px]"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingBag size={18} />
          <span className="bp600:hidden">My order</span>
          {cartCount > 0 && (
            <b className="grid h-[18px] w-[18px] place-items-center rounded-full bg-brand-orange text-[10px]">
              {cartCount}
            </b>
          )}
        </button>
        <button
          className="mobile-menu hidden place-items-center border-0 bg-transparent px-[6px] py-px text-brand-ink bp820:grid bp600:p-[5px]"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <main className="mx-auto max-w-[1180px] px-6 bp600:px-[17px]">
        <section className="hero grid min-h-[510px] grid-cols-[1fr_1fr] items-center gap-[65px] px-[22px] pb-[70px] pt-[50px] bp1050:gap-[35px] bp820:min-h-[430px] bp820:gap-5 bp820:px-[10px] bp820:pb-[55px] bp820:pt-[35px] bp600:grid-cols-[1fr] bp600:gap-5 bp600:px-[3px] bp600:pb-[50px] bp600:pt-[39px]">
          <div className="hero-copy">
            <div className="eyebrow flex items-center gap-[9px] text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
              <span className="eyebrow-dot h-[7px] w-[7px] rounded-full bg-brand-green shadow-[0_0_0_4px_#2780521c]" />
              MADE FOR FOOD LOVERS IN OWERRI
            </div>
            <h1 className="mb-[17px] mt-[21px] font-heading text-[clamp(42px,5.2vw,65px)] font-extrabold leading-[1.08] tracking-[-3.6px] bp1050:text-[55px] bp820:text-[48px] bp600:text-[49px] bp600:tracking-[-2.8px]">
              Your next favourite
              <br />
              <em className="font-serif font-medium text-brand-orange">meal</em> is closer
              <br />
              than you think.
            </h1>
            <p className="m-0 max-w-[445px] text-[14px] leading-[1.8] text-[#81756d] bp600:text-[12px]">
              Discover delicious meals from food vendors around you. Find what
              you're craving, choose your favourite and enjoy it at your
              doorstep.
            </p>
            <div className="hero-actions mt-[27px] flex items-center gap-6">
              <a
                className="primary-button inline-flex items-center gap-5 rounded-[7px] bg-brand-orange px-[18px] py-[14px] text-[11px] font-bold text-white shadow-[0_8px_20px_#e9653229] hover:bg-[#d95325] hover:[transform:translateY(-1px)]"
                href="#discover"
              >
                Explore meals <ArrowRight size={17} />
              </a>
              <a
                className="text-link border-b border-[#cfc1b6] pb-1 text-[11px] font-bold"
                href="#vendors"
              >
                Browse vendors
              </a>
            </div>
            <div className="hero-proof mt-10 flex items-center gap-3">
              <div className="avatar-stack flex pl-1">
                <span className={`${avatarClass} bg-[#d7a27d]`}>M</span>
                <span className={`${avatarClass} bg-[#758a65]`}>A</span>
                <span className={`${avatarClass} bg-[#bc7760]`}>F</span>
              </div>
              <div className="grid gap-[3px]">
                <strong className="text-[10px]">Local food. Real vendors.</strong>
                <small className="text-[9px] text-[#958980]">
                  Discover what's cooking around you.
                </small>
              </div>
            </div>
          </div>
          <div className="hero-visual relative mx-3 h-[390px] bp820:mx-0 bp820:h-[330px] bp600:mx-[7px] bp600:h-[285px]">
            <div className="hero-image-main absolute inset-[12px_25px_15px_45px] overflow-hidden rounded-b-[13px] rounded-t-[48%] bg-[#f1d9c5] [transform:rotate(2deg)] after:absolute after:inset-0 after:bg-[linear-gradient(0deg,#2e1d1620,transparent_55%)] after:content-[''] bp600:inset-[4px_25px_8px_37px]">
              <picture className="contents">
                <source
                  media="(max-width: 600px)"
                  srcSet={HERO_MOBILE_SRCSET}
                  sizes={HERO_MOBILE_SIZES}
                />
                <img
                  src={HERO_SRC}
                  srcSet={HERO_DESKTOP_SRCSET}
                  sizes={HERO_DESKTOP_SIZES}
                  alt="Freshly prepared meal"
                  width="720"
                  height="870"
                  fetchpriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </picture>
            </div>
            <div className="floating-note note-top absolute left-0 top-[47px] z-[2] flex items-center gap-[10px] rounded-[9px] bg-[#fffdf9] px-[15px] py-3 shadow-[0_12px_35px_#4c2b171b] bp820:p-[9px] bp600:left-[-4px] bp600:top-[22px]">
              <span className="note-icon grid h-[33px] w-[33px] place-items-center rounded-[9px] bg-[#e6f2e9] text-brand-green">
                <MapPin size={17} />
              </span>
              <span className="grid gap-1">
                <strong className="text-[10px]">Good food nearby</strong>
                <small className="text-[9px] text-[#93867d]">
                  Find meals around Owerri
                </small>
              </span>
            </div>
            <div className="floating-note note-bottom absolute bottom-[44px] right-[-5px] z-[2] flex items-center gap-[10px] rounded-[9px] bg-[#fffdf9] px-[15px] py-3 shadow-[0_12px_35px_#4c2b171b] bp820:right-[-10px] bp820:p-[9px] bp600:bottom-[25px] bp600:right-[-7px]">
              <span className="note-icon orange grid h-[33px] w-[33px] place-items-center rounded-[9px] bg-[#fff0e8] text-brand-orange">
                <Clock3 size={17} />
              </span>
              <span className="grid gap-1">
                <strong className="text-[10px]">Made fresh</strong>
                <small className="text-[9px] text-[#93867d]">
                  Order from local kitchens
                </small>
              </span>
            </div>
            <div className="hero-stamp absolute bottom-[18px] left-[15px] grid h-[78px] w-[78px] place-content-center rounded-full bg-brand-orange text-center text-[11px] font-extrabold leading-[1.05] tracking-[1px] text-white shadow-[0_8px_20px_#e9653240] [transform:rotate(-12deg)] bp600:bottom-1 bp600:left-[2px] bp600:h-[65px] bp600:w-[65px] bp600:text-[9px]">
              GOOD
              <br />
              FOOD
              <br />
              <span className="mt-1 text-[6px] tracking-[1px]">GOOD MOOD</span>
            </div>
          </div>
        </section>

        <section className="quick-search mb-[76px] rounded-[12px] border border-brand-line bg-white px-[30px] py-[27px] shadow-[0_14px_40px_#59351a08] bp820:mb-[60px] bp820:p-[22px] bp600:mb-[52px] bp600:px-[15px] bp600:py-[19px]">
          <div className="quick-search-heading flex items-end justify-between bp600:flex-col bp600:items-start bp600:gap-2">
            <div>
              <span className="section-kicker text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
                LET'S FIND SOMETHING GOOD
              </span>
              <h2 className="mb-0 mt-[7px] font-heading text-[23px] font-bold tracking-[-1px] bp600:text-[21px]">
                What are you craving?
              </h2>
            </div>
            <span className="search-caption flex items-center gap-[5px] text-[10px] text-[#8c7f75] bp600:text-[9px]">
              <MapPin size={14} /> Showing food around {location}
            </span>
          </div>
          <div className="search-row mt-[19px] flex gap-[10px] bp600:grid bp600:grid-cols-[1fr_auto]">
            <label className="big-search flex h-[49px] flex-1 items-center gap-3 rounded-[7px] border border-brand-line px-[15px] text-[#a1968d] bp600:col-span-full bp600:h-[46px]">
              <Search size={20} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  document
                    .getElementById("discover")
                    .scrollIntoView({ behavior: "smooth" })
                }
                placeholder="Try “jollof rice”, “shawarma”..."
                className={searchInputClass}
              />
            </label>
            <button
              className="location-button flex items-center gap-2 rounded-[7px] border border-brand-line bg-white px-[14px] text-[11px] font-bold text-black bp600:h-[43px] bp600:px-[10px]"
              onClick={() =>
                setLocation(
                  location === "Owerri" ? "Ikenegbu, Owerri" : "Owerri",
                )
              }
            >
              <MapPinned size={17} />
              {location}
              <ChevronDown size={15} />
            </button>
            <button
              className="search-submit flex items-center gap-3 rounded-[7px] border-0 bg-brand-orange px-[19px] text-[11px] font-bold text-white [transition:.2s] hover:bg-[#d95325] hover:[transform:translateY(-1px)] bp600:justify-center bp600:px-3"
              onClick={() =>
                document
                  .getElementById("discover")
                  .scrollIntoView({ behavior: "smooth" })
              }
            >
              Find food <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <section
          className="content-section px-1 pb-[78px] bp600:pb-[58px]"
          id="discover"
        >
          <div className="section-heading flex items-end justify-between">
            <div>
              <span className="section-kicker text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
                MADE FRESH, FOUND HERE
              </span>
              <h2 className="mb-[5px] mt-2 font-heading text-[27px] font-bold tracking-[-1px] bp600:text-[22px]">
                Explore popular meals
              </h2>
              <p className="m-0 text-[11px] text-[#92867d] bp600:max-w-[240px] bp600:text-[10px] bp600:leading-[1.5]">
                Something delicious is waiting around the corner.
              </p>
            </div>
            <a
              className="view-all flex items-center gap-[9px] pb-1 text-[10px] font-bold text-brand-orange bp600:text-[9px] bp600:whitespace-nowrap"
              href="#discover"
            >
              View all meals <ArrowRight size={16} />
            </a>
          </div>
          <div className="category-row mb-[19px] mt-[25px] flex flex-wrap gap-2 bp600:mb-[15px] bp600:mt-[19px] bp600:gap-[6px]">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category-chip active rounded-[30px] border border-brand-ink bg-brand-ink px-[17px] py-[9px] text-[10px] font-semibold text-white bp600:px-3 bp600:py-2 bp600:text-[9px]"
                    : "category-chip rounded-[30px] border border-brand-line bg-white px-[17px] py-[9px] text-[10px] font-semibold text-[#776b63] bp600:px-3 bp600:py-2 bp600:text-[9px]"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
          {filteredMeals.length ? (
            <div className="meal-grid grid grid-cols-[repeat(3,1fr)] gap-[19px] bp820:grid-cols-[repeat(2,1fr)] bp600:grid-cols-[1fr_1fr] bp600:gap-[10px]">
              {filteredMeals.map((meal) => (
                <article className={`meal-card group ${cardClass}`} key={meal.id}>
                  <div className="meal-image relative h-[190px] overflow-hidden bg-[#f1e6dc] bp1050:h-[165px] bp600:h-[132px]">
                    <picture className="contents">
                      <source
                        media="(max-width: 710px)"
                        srcSet={meal.image.mobileSrcSet}
                        sizes={cardMobileSizes}
                      />
                      <img
                        src={meal.image.src}
                        srcSet={meal.image.desktopSrcSet}
                        sizes={cardDesktopSizes}
                        alt={meal.name}
                        width="400"
                        height="211"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover [transition:transform_.5s] group-hover:[transform:scale(1.04)]"
                      />
                    </picture>
                    {meal.tag && (
                      <span className="meal-tag absolute left-3 top-3 rounded-[4px] bg-[#fff9f1] px-2 py-[6px] text-[8px] font-extrabold text-[#7a4b32]">
                        {meal.tag}
                      </span>
                    )}
                    <button
                      className="favourite absolute right-3 top-3 grid h-[30px] w-[30px] place-items-center rounded-full border-0 bg-white px-[6px] py-px text-[#786b62] hover:text-brand-orange"
                      aria-label={`Save ${meal.name}`}
                    >
                      <Heart size={17} />
                    </button>
                  </div>
                  <div className="meal-info px-[15px] pb-[13px] pt-[14px] bp600:p-[10px]">
                    <div className="meal-title-line flex items-center justify-between gap-2 bp600:items-start">
                      <h3 className="m-0 text-[13px] font-bold tracking-[-0.2px] bp600:text-[11px] bp600:leading-[1.35]">
                        {meal.name}
                      </h3>
                      <span className={`rating ${ratingClass} bp600:text-[9px]`}>
                        <Star size={13} fill="currentColor" />
                        {meal.rating}
                      </span>
                    </div>
                    <p className="mb-3 mt-[6px] text-[10px] text-[#94877e] bp600:mb-[9px] bp600:mt-[5px] bp600:text-[9px]">
                      {meal.vendor}
                    </p>
                    <div className="meal-meta flex items-center justify-between border-b border-[#f1ebe5] pb-3 bp600:pb-[9px]">
                      <span className={`${metaSpanClass} bp600:text-[8px]`}>
                        <Clock3 size={13} />
                        {meal.time}
                      </span>
                      <span className="meal-category flex items-center gap-[5px] rounded-[4px] bg-[#f7f1eb] px-2 py-[5px] text-[9px] text-[#8d8178] bp600:hidden bp600:text-[8px]">
                        {meal.category}
                      </span>
                    </div>
                    <div className="meal-bottom flex items-center justify-between gap-2 pt-[11px] bp600:pt-[9px]">
                      <strong className="text-[15px] bp600:text-[13px]">
                        {money(meal.price)}
                      </strong>
                      <button
                        className="add-button grid h-[30px] w-[30px] place-items-center rounded-[6px] border-0 bg-[#fff0e8] px-[6px] py-px text-brand-orange hover:bg-brand-orange hover:text-white"
                        onClick={() => addToCart(meal)}
                        aria-label={`Add ${meal.name} to order`}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state rounded-[10px] border border-dashed border-brand-line bg-white px-[15px] py-[55px] text-center text-[#9b8e84]">
              <Search size={26} className="inline align-baseline" />
              <h3 className="mb-[5px] mt-3 text-[1.17em] font-bold text-brand-ink">
                No meals found
              </h3>
              <p className="my-[11px] text-[11px]">
                Try another search or choose a different category.
              </p>
              <button
                className="rounded-[6px] border-0 bg-brand-orange px-[14px] py-[10px] text-[10px] font-bold text-white"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section
          className="vendor-section px-1 pb-[78px] pt-[6px] bp600:pb-[58px]"
          id="vendors"
        >
          <div className="section-heading flex items-end justify-between">
            <div>
              <span className="section-kicker text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
                GOOD PEOPLE, GOOD FOOD
              </span>
              <h2 className="mb-[5px] mt-2 font-heading text-[27px] font-bold tracking-[-1px] bp600:text-[22px]">
                Meet local food vendors
              </h2>
              <p className="m-0 text-[11px] text-[#92867d] bp600:max-w-[240px] bp600:text-[10px] bp600:leading-[1.5]">
                Discover the kitchens bringing your cravings to life.
              </p>
            </div>
            <a
              className="view-all flex items-center gap-[9px] pb-1 text-[10px] font-bold text-brand-orange bp600:text-[9px] bp600:whitespace-nowrap"
              href="#vendors"
            >
              Explore vendors <ArrowRight size={16} />
            </a>
          </div>
          <div className="vendor-grid mt-[25px] grid grid-cols-[repeat(3,1fr)] gap-[19px] bp820:grid-cols-[repeat(2,1fr)] bp600:grid-cols-[1fr_1fr] bp600:gap-[10px]">
            {vendors.map((vendor) => (
              <article className={`vendor-card group ${cardClass}`} key={vendor.name}>
                <picture className="contents">
                  <source
                    media="(max-width: 710px)"
                    srcSet={vendor.image.mobileSrcSet}
                    sizes={cardMobileSizes}
                  />
                  <img
                    src={vendor.image.src}
                    srcSet={vendor.image.desktopSrcSet}
                    sizes={cardDesktopSizes}
                    alt="Food from vendor"
                    width="400"
                    height="211"
                    loading="lazy"
                    decoding="async"
                    className="inline h-[145px] w-full max-w-none object-cover align-baseline bp600:h-[105px]"
                  />
                </picture>
                <div className="vendor-card-body p-[14px] bp600:p-[10px]">
                  <div className="vendor-card-top flex items-center justify-between gap-2 bp600:items-start">
                    <div>
                      <h3 className="m-0 text-[13px] font-bold tracking-[-0.2px] bp600:text-[11px]">
                        {vendor.name}
                      </h3>
                      <p className="mb-0 mt-[5px] text-[9px] text-[#978a80]">
                        {vendor.cuisine}
                      </p>
                    </div>
                    <span className={`rating ${ratingClass} bp600:text-[8px]`}>
                      <Star size={13} fill="currentColor" />
                      {vendor.rating}
                    </span>
                  </div>
                  <div className="vendor-meta mb-[13px] mt-[17px] flex gap-[14px] bp600:mb-3 bp600:mt-3 bp600:grid bp600:gap-[7px]">
                    <span className="flex items-center gap-[5px] text-[9px] text-[#84786e]">
                      <MapPin size={14} />
                      {vendor.area}
                    </span>
                    <span className="flex items-center gap-[5px] text-[9px] text-[#84786e]">
                      <Clock3 size={14} />
                      {vendor.eta}
                    </span>
                  </div>
                  <div className="vendor-card-foot flex items-center justify-between gap-2 border-t border-[#f1ebe5] pt-3">
                    <span className="text-[9px] text-[#958980] bp600:text-[8px]">
                      {vendor.count}
                    </span>
                    <button
                      className="flex items-center gap-[7px] border-0 bg-transparent px-[6px] py-px text-[9px] font-bold text-brand-orange bp600:gap-[3px] bp600:text-[8px]"
                      onClick={() => {
                        setQuery(vendor.name);
                        document
                          .getElementById("discover")
                          .scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      View menu <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className="how-section grid grid-cols-[0.8fr_1.4fr] gap-[70px] border-t border-brand-line px-1 pb-[75px] pt-[66px] bp820:grid-cols-[1fr] bp820:gap-7 bp600:px-[3px] bp600:py-12"
          id="how"
        >
          <div className="how-intro">
            <span className="section-kicker text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
              GOOD FOOD IN A FEW STEPS
            </span>
            <h2 className="my-[10px] font-heading text-[36px] font-bold leading-[1.15] tracking-[-1.8px] bp600:text-[31px]">
              Cravings made
              <br className="bp820:hidden" />
              <em className="font-serif font-medium text-brand-orange">simple.</em>
            </h2>
            <p className="my-[11px] max-w-[260px] text-[11px] leading-[1.8] text-[#8d8178]">
              From finding the right meal to that first delicious bite, Comida
              keeps it easy.
            </p>
          </div>
          <div className="steps grid grid-cols-[repeat(3,1fr)] gap-5 bp600:gap-[13px]">
            <div className="step relative pt-[10px]">
              <span className="text-[10px] font-extrabold tracking-[1px] text-[#c2b4a8]">
                01
              </span>
              <div className={`step-icon ${stepIconClass} bg-[#fff0e8] text-brand-orange`}>
                <Search />
              </div>
              <h3 className="mb-[7px] mt-0 text-[13px] font-bold bp600:text-[11px]">
                Discover
              </h3>
              <p className="m-0 text-[10px] leading-[1.7] text-[#8d8178] bp600:text-[9px]">
                Find meals and local vendors around your location.
              </p>
            </div>
            <div className="step relative pt-[10px]">
              <span className="text-[10px] font-extrabold tracking-[1px] text-[#c2b4a8]">
                02
              </span>
              <div className={`step-icon ${stepIconClass} bg-[#eaf3eb] text-brand-green`}>
                <ShoppingBag />
              </div>
              <h3 className="mb-[7px] mt-0 text-[13px] font-bold bp600:text-[11px]">
                Order
              </h3>
              <p className="m-0 text-[10px] leading-[1.7] text-[#8d8178] bp600:text-[9px]">
                Choose what you love and place your order with ease.
              </p>
            </div>
            <div className="step relative pt-[10px]">
              <span className="text-[10px] font-extrabold tracking-[1px] text-[#c2b4a8]">
                03
              </span>
              <div className={`step-icon ${stepIconClass} bg-[#f8eee1] text-[#b87c32]`}>
                <Bike />
              </div>
              <h3 className="mb-[7px] mt-0 text-[13px] font-bold bp600:text-[11px]">
                Enjoy
              </h3>
              <p className="m-0 text-[10px] leading-[1.7] text-[#8d8178] bp600:text-[9px]">
                Your food gets delivered. You enjoy every bite.
              </p>
            </div>
          </div>
        </section>

        <section className="cta-band relative mb-[70px] flex items-center justify-between overflow-hidden rounded-[13px] bg-brand-ink px-12 py-[43px] text-[#fff7ee] bp600:mb-[50px] bp600:grid bp600:gap-[23px] bp600:px-[22px] bp600:py-[29px]">
          <div>
            <span className={`section-kicker ${sectionKickerBase} text-[#f49a75]`}>
              A LITTLE MORE FLAVOUR IN YOUR DAY
            </span>
            <h2 className="my-[10px] font-heading text-[30px] font-bold leading-[1.2] tracking-[-1px] bp600:text-[26px]">
              Good food is always
              <br />a good idea.
            </h2>
            <p className="m-0 text-[10px] text-[#c4b3a7]">
              Discover something delicious around you today.
            </p>
          </div>
          <a
            href="#discover"
            className="primary-button light relative z-[1] inline-flex w-max items-center gap-5 rounded-[7px] bg-brand-cream px-[18px] py-[14px] text-[11px] font-bold text-brand-ink shadow-[0_8px_20px_#e9653229] hover:[transform:translateY(-1px)]"
          >
            Find your next meal <ArrowRight size={17} />
          </a>
          <div className="cta-decoration absolute right-[27%] top-[-80px] font-serif text-[260px] text-[#ffffff08] [transform:rotate(-12deg)]">
            C.
          </div>
        </section>
      </main>

      <footer className="footer mx-auto grid max-w-[1180px] grid-cols-[1fr_1fr] items-center px-6 pb-[25px] pt-0 bp600:px-[17px] bp600:pb-5">
        <a
          className="brand flex shrink-0 items-center gap-[10px]"
          href="/"
          aria-label="Comida home"
        >
          <BrandLogo
            variant="light"
            loading="lazy"
            className="footer-logo w-[180px] max-w-none bp600:w-[155px]"
          />
        </a>
        <p className="my-[10px] text-right text-[10px] text-[#93867d] bp600:my-[9px] bp600:text-[9px]">
          Bringing good food and good people closer.
        </p>
        <div className="footer-bottom col-span-full mt-[23px] flex justify-between border-t border-brand-line pt-[17px] text-[9px] text-[#a1958c] bp600:text-[8px]">
          <span>© 2026 Comida. All rights reserved.</span>
          <span>Made with care in Nigeria.</span>
        </div>
      </footer>

      {cartOpen && (
        <div
          className="drawer-backdrop fixed inset-0 z-20 flex justify-end bg-[#21140f70]"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-drawer flex h-full w-[min(440px,100%)] animate-slide-in flex-col bg-[#fffaf5] p-[25px] shadow-[-15px_0_45px_#1d100d22] bp600:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head flex items-center justify-between border-b border-brand-line pb-5">
              <div>
                <span className="section-kicker text-[9px] font-extrabold tracking-[1.7px] text-brand-orange">
                  YOUR SELECTION
                </span>
                <h2 className="my-[5px] font-heading text-[23px] font-bold">
                  My order <span className="text-[15px] text-[#a99a8e]">({cartCount})</span>
                </h2>
              </div>
              <button
                className="close-button grid h-[34px] w-[34px] place-items-center rounded-full border border-brand-line bg-white px-[6px] py-px text-black"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>
            {cart.length ? (
              <>
                <div className="cart-items flex-1 overflow-auto py-3">
                  {cart.map((item) => (
                    <div
                      className="cart-item flex gap-[13px] border-b border-brand-line py-[13px]"
                      key={item.id}
                    >
                      <img
                        src={unsplashUrl(item.photo, 164, 164)}
                        srcSet={`${unsplashUrl(item.photo, 164, 164)} 1x, ${unsplashUrl(item.photo, 328, 328)} 2x`}
                        alt={item.name}
                        width="82"
                        height="82"
                        loading="lazy"
                        decoding="async"
                        className="h-[82px] w-[82px] rounded-[8px] object-cover"
                      />
                      <div className="cart-item-info grid flex-1 grid-cols-[1fr_auto] items-center gap-1">
                        <strong className="text-[12px]">{item.name}</strong>
                        <small className="col-span-full text-[10px] text-[#978a80]">
                          {item.vendor}
                        </small>
                        <b className="col-span-full text-[12px]">{money(item.price)}</b>
                        <div className="quantity col-start-2 row-start-1 flex items-center gap-[10px]">
                          <button
                            className="grid h-[23px] w-[23px] place-items-center rounded-[5px] border border-brand-line bg-white px-[6px] py-px text-black"
                            onClick={() => changeQuantity(item.id, -1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span className="text-[11px]">{item.quantity}</span>
                          <button
                            className="grid h-[23px] w-[23px] place-items-center rounded-[5px] border border-brand-line bg-white px-[6px] py-px text-black"
                            onClick={() => changeQuantity(item.id, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary border-t border-brand-line pt-4">
                  <div className="my-[10px] flex justify-between text-[11px]">
                    <span>Food subtotal</span>
                    <strong className="text-[11px]">{money(subtotal)}</strong>
                  </div>
                  <div className="my-[10px] flex justify-between text-[11px]">
                    <span>Comida service fee</span>
                    <strong className="text-[11px]">{money(500)}</strong>
                  </div>
                  <div className="delivery-note my-[14px] flex items-start gap-2 rounded-[7px] bg-[#f3eee7] p-[11px] text-[9px] leading-[1.5] text-[#76695f]">
                    <Bike size={15} className="shrink-0 text-brand-orange" />
                    <span>
                      Delivery fee is paid directly to your rider on delivery
                      (cash or bank transfer).
                    </span>
                  </div>
                  <div className="cart-total my-[10px] flex justify-between border-t border-brand-line pt-[14px] text-[11px] font-extrabold">
                    <span>Online payment</span>
                    <strong className="text-[17px]">{money(subtotal + 500)}</strong>
                  </div>
                  <button
                    className="checkout-button mt-[13px] flex h-[47px] w-full items-center justify-center gap-3 rounded-[7px] border-0 bg-brand-orange text-[11px] font-bold text-white"
                    onClick={checkoutDemo}
                  >
                    Continue to checkout <ArrowRight size={17} />
                  </button>
                  <small className="demo-note mt-[10px] block text-center text-[9px] text-[#9a8e84]">
                    Demo experience — live payments are not enabled.
                  </small>
                </div>
              </>
            ) : (
              <div className="cart-empty m-auto text-center text-[#a09389]">
                <ShoppingBag size={35} className="inline align-baseline" />
                <h3 className="my-[1em] font-heading text-[1.17em] font-bold text-brand-ink">
                  Your order is waiting
                </h3>
                <p className="mb-[18px] mt-[11px] text-[11px]">
                  Add a meal you love and it'll show up here.
                </p>
                <button
                  className="rounded-[6px] border-0 bg-brand-orange px-[14px] py-[10px] text-[10px] font-bold text-white"
                  onClick={() => setCartOpen(false)}
                >
                  Explore meals
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
      {toast && (
        <div
          className="toast fixed bottom-[25px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-[9px] whitespace-nowrap rounded-lg bg-brand-ink px-[17px] py-3 text-[11px] text-white shadow-[0_8px_30px_#21140f33] bp600:w-[calc(100%-30px)] bp600:justify-center bp600:whitespace-normal bp600:text-center"
          role="status"
          aria-live="polite"
        >
          {toastTone === "warning" ? (
            <WifiOff size={17} className="shrink-0 text-[#f2a37b]" />
          ) : (
            <CheckCircle2 size={17} className="shrink-0 text-[#8bd3a2]" />
          )}
          {toast}
        </div>
      )}
    </div>
  );
}

export default Storefront;
