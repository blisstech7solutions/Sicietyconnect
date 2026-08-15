
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  Text,
  TextInput,
  View,
  Image,
} from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./src/firebase";
import {
  addExpense,
  addMaintenanceBill,
  approveExpense,
  rejectExpense,
  calculateFinancialSummary,
  createSociety,
  createWingWithFlats,
  findSocieties,
  getAuditLogs,
  getExpenses,
  getFinancialTransactions,
  getFlat,
  getFlats,
  getMaintenanceBills,
  getMaintenancePayments,
  getMaintenanceRule,
  getMembers,
  getProfile,
  getSociety,
  getSocietyJoinOptions,
  getUserMemberships,
  getInvitedMemberships,
  getWings,
  joinSociety,
  login,
  logout,
  permissionsFor,
  saveFlat,
  saveMaintenanceRule,
  signup,
  updateExpense,
  upsertCommitteeMember,
  updateMemberRole,
  voidExpense,
  monthOf,
} from "./src/services";
import { theme } from "./src/theme";
import type {
  Expense,
  Flat,
  MaintenanceBill,
  MaintenancePayment,
  MaintenanceRule,
  Member,
  MemberType,
  Society,
  SocietyType,
  UserProfile,
  Wing,
} from "./src/types";
import {
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Edit3,
  Home,
  LogOut,
  Plus,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react-native";

const money = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const initials = (name = "SC") => name.split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase();
const readable = (e: unknown) => e instanceof Error ? e.message : "Something went wrong. Please try again.";
const currentMonth = () => monthOf(new Date());
const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};
const recentMonths = (count = 24) => Array.from({ length: count }, (_, index) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - index);
  return monthOf(d);
});

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [society, setSociety] = useState<Society | null>(null);
  const [membership, setMembership] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async next => {
    setLoading(true);
    setUser(next);
    if (!next) {
      setProfile(null);
      setSociety(null);
      setMembership(null);
      setLoading(false);
      return;
    }
    try {
      let p = await getProfile(next.uid);
      if (p) {
        await getInvitedMemberships(next.uid);
        p = await getProfile(next.uid);
      }
      setProfile(p);
      if (p?.societyIds?.length) {
        const memberships = await getUserMemberships(p);
        if (memberships.length === 1) {
          setSociety(memberships[0].society);
          setMembership(memberships[0].member);
        }
      }
    } catch (e) {
      Alert.alert("Account loading failed", readable(e));
    } finally {
      setLoading(false);
    }
  }), []);

  if (loading) return <Splash />;
  if (!user) return <LandingPage />;
  if (!profile) return <Splash />;
  if (!society || !membership) {
    return <SocietyPicker profile={profile} onSelected={(s, m) => { setSociety(s); setMembership(m); }} />;
  }
  return <MainApp profile={profile} society={society} membership={membership} onSwitchSociety={() => { setSociety(null); setMembership(null); }} />;
}

function Splash() {
  return <View style={styles.splash}>
    <View style={styles.logo}><Building2 size={34} color="#fff" /></View>
    <Text style={styles.brand}>Society Connect</Text>
    <ActivityIndicator color={theme.primary} />
  </View>;
}


function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const { width } = useWindowDimensions();
  const isMobile = width < 760;

  if (showAuth) {
    return (
      <Auth
        initialMode={authMode}
        onBack={() => setShowAuth(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.landingCompact}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.landingCompactScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        {/* <View style={[styles.homeHeader, isMobile && styles.homeHeaderMobile]}>
          <View style={styles.homeLogoWrap}>
            <Image
              source={require("./assets/BLISS TECH7.png")}
              style={styles.homeLogo}
              resizeMode="contain"
            />
            <Text style={styles.homeBrandFallback}>Society Connect</Text>
          </View>

          <Pressable
            style={styles.homeLoginButton}
            onPress={() => {
              setAuthMode("login");
              setShowAuth(true);
            }}
          >
            <Text style={styles.homeLoginText}>Login / Sign Up</Text>
          </Pressable>
        </View> */}
{/* Header */}
<View style={[styles.homeHeader, isMobile && styles.homeHeaderMobile]}>

  {/* Society Connect Logo */}
  <View style={styles.homeLogoWrap}>
    <Image
      source={require("./assets/Societyconnect.png")}
      style={styles.homeLogo}
      resizeMode="contain"
    />
  </View>

{/* Brand Text */}
<View style={styles.homeBrandText}>
   {!isMobile && (
  <Text style={styles.homeBrandTitle}>
    SOCIETY CONNECT
  </Text>
  )}
  {!isMobile && (
    <Text style={styles.homeBrandSubtitle}>
      BLISS TECH7 SOLUTIONS
    </Text>
  )}
</View>

  {/* Bliss Tech Logo */}
  <View style={styles.homeBlissLogoWrap}>
    <Image
      source={require("./assets/BLISS TECH7.png")}
      style={styles.homeBlissLogo}
      resizeMode="contain"
    />
  </View>

  {/* Login / Sign Up */}
  <Pressable
    style={styles.homeLoginButton}
    onPress={() => {
      setAuthMode("login");
      setShowAuth(true);
    }}
  >
    <Text style={styles.homeLoginText}>
      Login / Sign Up
    </Text>
  </Pressable>

</View>
        {/* Compact hero */}
        <View style={[styles.homeHero, isMobile && styles.homeHeroMobile]}>
          <View style={[styles.homeHeroCopy, isMobile && { alignItems: "center" }]}>
            <Text style={styles.homeEyebrow}>SOCIETY MANAGEMENT MADE SIMPLE</Text>
            <Text style={[styles.homeTitle, isMobile && styles.homeTitleMobile]}>
              Smart Society.
              {"\n"}
              <Text style={styles.homeTitleAccent}>Stronger Communities.</Text>
            </Text>
            <Text style={[styles.homeDescription, isMobile && { textAlign: "center" }]}>
              Manage residents, flats, maintenance, expenses and reports in one simple platform.
            </Text>

            <Pressable
              style={styles.homePrimaryButton}
              onPress={() => {
                setAuthMode("signup");
                setShowAuth(true);
              }}
            >
              <Text style={styles.homePrimaryText}>Get Started</Text>
              <ChevronRight size={17} color="#fff" />
            </Pressable>
          </View>

          {!isMobile && (
            <View style={styles.homePreview}>
              <Text style={styles.homePreviewTitle}>Society Overview</Text>
              <Text style={styles.homePreviewSub}>Everything important in one place</Text>
              <View style={styles.homePreviewLine} />
              <View style={styles.homePreviewRow}>
                <View style={styles.homePreviewItem}>
                  <Building2 size={18} color="#F97316" />
                  <Text style={styles.homePreviewValue}>Flats</Text>
                </View>
                <View style={styles.homePreviewItem}>
                  <Users size={18} color="#F97316" />
                  <Text style={styles.homePreviewValue}>Residents</Text>
                </View>
              </View>
              <View style={styles.homePreviewRow}>
                <View style={styles.homePreviewItem}>
                  <Receipt size={18} color="#F97316" />
                  <Text style={styles.homePreviewValue}>Maintenance</Text>
                </View>
                <View style={styles.homePreviewItem}>
                  <BarChart3 size={18} color="#F97316" />
                  <Text style={styles.homePreviewValue}>Reports</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Features */}
        <View style={styles.homeFeaturesSection}>
          <Text style={styles.homeSectionTitle}>Everything your society needs</Text>
          <View style={[styles.homeFeatureRow, isMobile && styles.homeFeatureRowMobile]}>
            <HomeFeature icon={<Building2 />} title="Society" />
            <HomeFeature icon={<Users />} title="Residents" />
            <HomeFeature icon={<Wallet />} title="Maintenance" />
            <HomeFeature icon={<BarChart3 />} title="Reports" />
          </View>
        </View>

        {/* Short description */}
        <View style={styles.homeAbout}>
          <Text style={styles.homeAboutTitle}>Simple. Secure. Connected.</Text>
          <Text style={styles.homeAboutText}>
            Society Connect brings your society's daily operations, people and finances together in one clean workspace.
          </Text>
        </View>

        {/* Logos - replace these files with your actual logos */}
        <View style={styles.homePartners}>
          <Text style={styles.homePartnersLabel}>IN ASSOCIATION WITH</Text>
          <View style={[styles.homePartnerRow, isMobile && styles.homePartnerRowMobile]}>
          
            <Image
              source={require("./assets/Societyconnect.png")}
              style={styles.homePartnerLogo}
              resizeMode="contain"
            />
            <Image
              source={require("./assets/BLISS TECH7.png")}
              style={styles.homePartnerLogo}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.homeFooter}>
          <Text style={styles.homeFooterBrand}>Society Connect</Text>
          <Text style={styles.homeFooterText}>Smart management for better communities.</Text>
          <Text style={styles.homeCopyright}>© 2026 Society Connect</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HomeFeature({ icon, title }: { icon: React.ReactElement; title: string }) {
  return (
    <View style={styles.homeFeatureCard}>
      <View style={styles.homeFeatureIcon}>
        {React.cloneElement(icon as React.ReactElement<any>, {
          size: 20,
          color: "#F97316",
        })}
      </View>
      <Text style={styles.homeFeatureText}>{title}</Text>
    </View>
  );
}

function LandingStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.landingStat}>
      <Text style={styles.landingStatValue}>{value}</Text>
      <Text style={styles.landingStatLabel}>{label}</Text>
    </View>
  );
}

function PartnerLogo({
  name,
  accent,
  type,
}: {
  name: string;
  accent: string;
  type: "bliss" | "society" | "tech7";
}) {
  return (
    <View style={styles.partnerLogo}>
      <View style={[
        styles.partnerLogoMark,
        type === "society" && styles.partnerLogoMarkSociety,
        type === "tech7" && styles.partnerLogoMarkTech7,
      ]}>
        {type === "bliss" ? (
          <Text style={styles.blissMark}>B</Text>
        ) : type === "tech7" ? (
          <Text style={styles.tech7Mark}>7</Text>
        ) : (
          <Building2 size={24} color="#fff" />
        )}
      </View>
      <View>
        <Text style={styles.partnerName}>{name}</Text>
        <Text style={styles.partnerAccent}>{accent}</Text>
      </View>
    </View>
  );
}

function LandingFeature({
  icon,
  title,
  text,
}: {
  icon: React.ReactElement;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.landingFeature}>
      <View style={styles.landingFeatureIcon}>
        {React.cloneElement(icon as React.ReactElement<any>, {
          size: 21,
          color: "#fff",
        })}
      </View>
      <Text style={styles.landingFeatureTitle}>{title}</Text>
      <Text style={styles.landingFeatureText}>{text}</Text>
    </View>
  );
}

function Auth({ initialMode = "login", onBack }: { initialMode?: "login" | "signup"; onBack?: () => void }) {

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email || !password || (mode === "signup" && !name)) return Alert.alert("Missing details", "Please fill all required fields.");
    if (mode === "signup" && phone.replace(/\D/g, "").length < 10) return Alert.alert("Invalid mobile", "Please enter a valid 10 digit mobile number.");
    try {
      setBusy(true);
      if (mode === "login") await login(email, password);
      else await signup(name, email, password, phone);
    } catch (e) {
      Alert.alert("Unable to continue", readable(e).replace("Firebase: ", ""));
    } finally { setBusy(false); }
  };

  return <SafeAreaView style={styles.auth}>
    <ScrollView contentContainerStyle={styles.authInner} keyboardShouldPersistTaps="handled">
      {onBack && (
        <Pressable style={styles.authBack} onPress={onBack}>
          <ChevronRight size={16} color={theme.primary} style={{ transform: [{ rotate: "180deg" }] }} />
          <Text style={styles.authBackText}>Back to home</Text>
        </Pressable>
      )}
      <View style={styles.logo}><Building2 size={32} color="#fff" /></View>
      <Text style={styles.h1}>Society Connect</Text>
      <Text style={styles.sub}>One secure place for residents, committees and society finances.</Text>
      <View style={styles.authCard}>
        <Text style={styles.cardTitle}>{mode === "login" ? "Welcome back" : "Create your account"}</Text>
        {mode === "signup" && <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" />}
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" />
        {mode === "signup" && <Field label="Mobile" value={phone} onChangeText={setPhone} placeholder="10 digit mobile" keyboardType="phone-pad" />}
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Minimum 6 characters" secureTextEntry />
        <Button title={busy ? "Please wait…" : mode === "login" ? "Login" : "Create account"} onPress={submit} disabled={busy} />
        <Pressable onPress={() => setMode(mode === "login" ? "signup" : "login")}><Text style={styles.switch}>{mode === "login" ? "New here? Create an account" : "Already have an account? Login"}</Text></Pressable>
      </View>
      <Text style={styles.foot}>Your society data is isolated with Firebase security rules.</Text>
    </ScrollView>
  </SafeAreaView>;
}

function SocietyPicker({ profile, onSelected }: { profile: UserProfile; onSelected: (s: Society, m: Member) => void }) {
  const [items, setItems] = useState<Array<{ society: Society; member: Member }>>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    try { setItems(await getUserMemberships(profile)); } catch (e) { Alert.alert("Access check failed", readable(e)); }
  };
  useEffect(() => { load(); }, []);

  const choose = (s: Society, m: Member) => onSelected(s, m);

  return <SafeAreaView style={styles.page}>
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.top}>
        <View><Text style={styles.kicker}>WELCOME</Text><Text style={styles.h2}>Your societies</Text></View>
        <Pressable onPress={logout}><LogOut size={21} color={theme.ink} /></Pressable>
      </View>
      {items.map(x => <Pressable key={x.society.id} style={styles.socCard} onPress={() => choose(x.society, x.member)}>
        <View style={styles.avatar}><Building2 size={23} color={theme.primary} /></View>
        <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{x.society.name}</Text><Text style={styles.muted}>{x.society.city} • {x.member.designation || x.member.role}</Text></View>
        <ChevronRight color={theme.muted} />
      </Pressable>)}
      <View style={styles.emptyHero}>
        <ShieldCheck size={42} color={theme.primary} />
        <Text style={styles.h3}>{items.length ? "Add another society" : "Get started"}</Text>
        <Text style={styles.mutedCenter}>Join an existing residential society or create one and become its administrator.</Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}><Button title="Join society" onPress={() => setShowJoin(true)} /></View>
          <View style={{ flex: 1 }}><Button title="Create society" onPress={() => setShowCreate(true)} /></View>
        </View>
      </View>
      <CreateSocietyModal visible={showCreate} profile={profile} onClose={() => setShowCreate(false)} onCreated={choose} />
      <JoinSocietyModal visible={showJoin} profile={profile} onClose={() => setShowJoin(false)} onJoined={choose} />
    </ScrollView>
  </SafeAreaView>;
}

function CreateSocietyModal({ visible, profile, onClose, onCreated }: { visible: boolean; profile: UserProfile; onClose: () => void; onCreated: (s: Society, m: Member) => void }) {
  const [type, setType] = useState<SocietyType>("STANDALONE");
  const [form, setForm] = useState({ name: "", email: "", mobile: "", address: "", city: "", state: "", pincode: "", registrationNumber: "", wingName: "A", floors: "5", flatsPerFloor: "4", refugeFlatNumbers: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key: keyof typeof form, value: string) => setForm(x => ({ ...x, [key]: value }));

  const create = async () => {
    setError("");
    if (!form.name || !form.email || !form.address || !form.city || !form.state || !form.pincode) {
      return Alert.alert("Required", "Please complete the society details.");
    }

    const floors = Number(form.floors);
    const flatsPerFloor = Number(form.flatsPerFloor);
    if (!Number.isInteger(floors) || !Number.isInteger(flatsPerFloor) || floors < 1 || flatsPerFloor < 1) {
      return Alert.alert("Invalid building", "Floors and flats per floor must be at least 1.");
    }

    const refugeFlatNumbers = Array.from(new Set(
      form.refugeFlatNumbers.split(",").map(x => x.trim()).filter(Boolean),
    ));
    const totalFlats = floors * flatsPerFloor;

    const invalidRefuge = refugeFlatNumbers.filter(flatNumber => {
      if (!/^\d+$/.test(flatNumber)) return true;
      const numeric = Number(flatNumber);
      const flatFloor = Math.floor(numeric / 100);
      const position = numeric % 100;
      return flatFloor < 1 || flatFloor > floors || position < 1 || position > flatsPerFloor;
    });

    if (invalidRefuge.length) {
      return Alert.alert("Invalid refuge flat", `Invalid refuge flat number(s): ${invalidRefuge.join(", ")}`);
    }
    if (refugeFlatNumbers.length >= totalFlats) {
      return Alert.alert("Invalid refuge setup", "At least one residential flat must remain.");
    }

    try {
      setBusy(true);
      const id = await createSociety({
        name: form.name,
        societyEmail: form.email,
        societyMobile: form.mobile,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        registrationNumber: form.registrationNumber,
        societyType: type,
      }, profile);

      await createWingWithFlats(id, {
        name: form.wingName || "A",
        floors,
        flatsPerFloor,
        isDefault: type === "STANDALONE",
        refugeFlatNumbers,
      } as any, profile);

      const [society, members] = await Promise.all([getSociety(id), getMembers(id)]);
      onClose();
      if (society && members[0]) onCreated(society, members[0]);
    } catch (e) {
      const message = readable(e);
      console.error("Create society failed:", e);
      setError(message);
      Alert.alert("Could not create society", message);
    } finally {
      setBusy(false);
    }
  };

  return <Modal visible={visible} animationType="slide">
    <SafeAreaView style={styles.modal}><ModalHeader title="Create your society" onClose={onClose} />
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Society type</Text>
        <ChoiceRow options={[{ label: "Standalone Building", value: "STANDALONE" }, { label: "MahaSociety / Multi-Wing", value: "MAHA_SOCIETY" }]} value={type} onChange={v => setType(v as SocietyType)} />
        <Text style={styles.section}>Society details</Text>
        <Field label="Society name *" value={form.name} onChangeText={v => update("name", v)} placeholder="ABC Residency" />
        <Field label="Society email *" value={form.email} onChangeText={v => update("email", v)} placeholder="office@society.com" keyboardType="email-address" />
        <Field label="Society mobile" value={form.mobile} onChangeText={v => update("mobile", v)} placeholder="Contact number" keyboardType="phone-pad" />
        <Field label="Address *" value={form.address} onChangeText={v => update("address", v)} placeholder="Full address" />
        <View style={styles.row}><View style={{ flex: 1 }}><Field label="City *" value={form.city} onChangeText={v => update("city", v)} placeholder="Pune" /></View><View style={{ width: 110 }}><Field label="Pincode *" value={form.pincode} onChangeText={v => update("pincode", v)} placeholder="411001" keyboardType="number-pad" /></View></View>
        <Field label="State *" value={form.state} onChangeText={v => update("state", v)} placeholder="Maharashtra" />
        <Field label="Registration number" value={form.registrationNumber} onChangeText={v => update("registrationNumber", v)} placeholder="Optional" />
        <Text style={styles.section}>Building setup</Text>
        <Field label={type === "STANDALONE" ? "Building / default wing name" : "First wing name"} value={form.wingName} onChangeText={v => update("wingName", v)} placeholder="A" />
        <View style={styles.row}><View style={{ flex: 1 }}><Field label="Floors" value={form.floors} onChangeText={v => update("floors", v)} keyboardType="number-pad" placeholder="12" /></View><View style={{ flex: 1 }}><Field label="Flats per floor" value={form.flatsPerFloor} onChangeText={v => update("flatsPerFloor", v)} keyboardType="number-pad" placeholder="8" /></View></View>
        <Field label="Refuge Area Flat Number(s)" value={form.refugeFlatNumbers} onChangeText={v => update("refugeFlatNumbers", v)} placeholder="Example: 707 or 707, 807" keyboardType="numbers-and-punctuation" />
        <Text style={styles.helper}>Example: 12 floors × 8 flats = 96. Refuge 707 = 95 residential flats. Refuge flats are excluded from Join Society, maintenance and collection calculations.</Text>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
        <Button title={busy ? "Creating…" : "Create society"} onPress={create} disabled={busy} />
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

function JoinSocietyModal({ visible, profile, onClose, onJoined }: { visible: boolean; profile: UserProfile; onClose: () => void; onJoined: (s: Society, m: Member) => void }) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Array<Pick<Society, "id" | "societyId" | "name" | "societyCode" | "societyEmail" | "city" | "state" | "societyType">>>([]);
  const [selected, setSelected] = useState<any>(null);
  const [wings, setWings] = useState<Wing[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [wingId, setWingId] = useState<string | null>(null);
  const [flatId, setFlatId] = useState<string | null>(null);
  const [memberType, setMemberType] = useState<MemberType>("OWNER");
  const [busy, setBusy] = useState(false);
  const doSearch = async () => { try { setResults(await findSocieties(search)); } catch (e) { Alert.alert("Search failed", readable(e)); } };
  useEffect(() => { if (selected) { getSocietyJoinOptions(selected.id).then(({ wings: w, flats: f }) => { setWings(w as Wing[]); setFlats(f as Flat[]); }); } }, [selected]);
  const join = async () => {
    if (!selected) return Alert.alert("Select society", "Please select a society first.");
    if (selected.societyType === "MAHA_SOCIETY" && !wingId) return Alert.alert("Select wing", "Please select your wing.");
    if (!flatId) return Alert.alert("Select flat", "Please select your flat.");
    try { setBusy(true); await joinSociety(profile, selected, { wingId, flatId, memberType }); const s = await getSociety(selected.id); const members = await getMembers(selected.id); const m = members.find(x => x.uid === profile.uid); onClose(); if (s && m) onJoined(s, m); } catch (e) { Alert.alert("Could not join", readable(e)); } finally { setBusy(false); }
  };
  const availableFlats = flats.filter(f => f.status !== "REFUGE" && (!wingId || f.wingId === wingId));
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modal}><ModalHeader title="Join existing society" onClose={onClose} />
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text style={styles.helper}>Search by exact Society Code, Society Email or Society Name. Only basic directory information is exposed before you join.</Text>
      <View style={styles.search}><Search size={18} color={theme.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Society code / name / email" style={{ flex: 1 }} autoCapitalize="none" /><Pressable onPress={doSearch}><Text style={styles.link}>Search</Text></Pressable></View>
      {results.map(r => <Pressable key={r.id} style={[styles.resultCard, selected?.id === r.id && styles.resultSelected]} onPress={() => setSelected(r)}><View style={styles.iconSoft}><Building2 size={18} color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{r.name}</Text><Text style={styles.muted}>{r.societyCode} • {r.city}, {r.state}</Text></View>{selected?.id === r.id && <Check color={theme.primary} />}</Pressable>)}
      {selected && <>
        <Text style={styles.section}>Your residence</Text>
        {selected.societyType === "MAHA_SOCIETY" && <><Text style={styles.label}>Wing</Text><ChoiceRow options={wings.map(w => ({ label: w.name, value: w.id }))} value={wingId || ""} onChange={v => { setWingId(v); setFlatId(null); }} /></>}
        <Text style={styles.label}>Flat</Text><ChoiceRow options={availableFlats.map(f => ({ label: f.flatNumber, value: f.id }))} value={flatId || ""} onChange={setFlatId} />
        <Text style={styles.label}>Member type</Text><ChoiceRow options={[{ label: "Owner", value: "OWNER" }, { label: "Tenant", value: "TENANT" }, { label: "Family Member", value: "FAMILY_MEMBER" }]} value={memberType} onChange={v => setMemberType(v as MemberType)} />
        <Button title={busy ? "Joining…" : "Join society"} onPress={join} disabled={busy} />
      </>}
    </ScrollView>
  </SafeAreaView></Modal>;
}

function MainApp({ profile, society, membership, onSwitchSociety }: { profile: UserProfile; society: Society; membership: Member; onSwitchSociety: () => void }) {
  const [screen, setScreen] = useState("dashboard");
  const [refresh, setRefresh] = useState(0);
  const perms = permissionsFor(membership);
  // Every active society member has society-wide VIEW access.
  // Role permissions remain responsible for CREATE/UPDATE/APPROVE actions.
  const nav = [
    ["dashboard", "Home", Home],
    ["flats", "Flats", Building2],
    ["maintenance", "Maintenance", Receipt],
    ["expenses", "Expenses", Wallet],
    ["reports", "Reports", BarChart3],
    ["committee", "People", Users],
  ] as const;
  const render = () => {
    if (screen === "flats") return <FlatsScreen society={society} profile={profile} membership={membership} refresh={refresh} onRefresh={() => setRefresh(x => x + 1)} />;
    if (screen === "maintenance") return <MaintenanceScreen society={society} profile={profile} membership={membership} refresh={refresh} onRefresh={() => setRefresh(x => x + 1)} />;
    if (screen === "expenses") return <ExpensesScreen society={society} profile={profile} membership={membership} refresh={refresh} onRefresh={() => setRefresh(x => x + 1)} />;
    if (screen === "reports") return <ReportsScreen society={society} membership={membership} refresh={refresh} />;
    if (screen === "committee") return <CommitteeScreen society={society} profile={profile} membership={membership} refresh={refresh} />;
    return <Dashboard society={society} profile={profile} membership={membership} go={setScreen} refresh={refresh} />;
  };
  return <SafeAreaView style={styles.app}><StatusBar barStyle="dark-content" />
    <View style={styles.societyBar}>
      <View style={styles.societyBarIcon}><Building2 size={19} color={theme.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.societyBarName} numberOfLines={1}>{society.name}</Text>
        <Text style={styles.societyBarMeta} numberOfLines={1}>
          {society.societyType === "MAHA_SOCIETY" ? "MahaSociety" : "Residential Society"} • {society.city}
        </Text>
      </View>
      <Pressable
        style={styles.societyBarAction}
        onPress={() => Alert.alert(society.name, `Society Code: ${society.societyCode}\n${society.city}, ${society.state}`, [
          { text: "Switch society", onPress: onSwitchSociety },
          { text: "Close" },
        ])}
      >
        <Text style={styles.societyBarActionText}>Society</Text>
        <ChevronDown size={15} color={theme.muted} />
      </Pressable>
    </View>
    <View style={styles.appBody}>{render()}</View>
    <View style={styles.nav}>{nav.map(([id, label, Icon]) => <Pressable key={id} style={styles.navItem} onPress={() => setScreen(id)}><Icon size={19} color={screen === id ? theme.primary : theme.muted} /><Text style={[styles.navText, screen === id && { color: theme.primary, fontWeight: "800" }]}>{label}</Text></Pressable>)}</View>
  </SafeAreaView>;
}

function Dashboard({ society, profile, membership, go, refresh }: { society: Society; profile: UserProfile; membership: Member; go: (s: string) => void; refresh: number }) {
  const [flats, setFlats] = useState<Flat[]>([]);
  const [bills, setBills] = useState<MaintenanceBill[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState({ openingBalance: 0, income: 0, expenses: 0, closingBalance: 0 });
  useEffect(() => { (async () => { try { const [f, b, e, s] = await Promise.all([
    getFlats(society.id, membership),
    getMaintenanceBills(society.id, currentMonth(), membership),
    getExpenses(society.id, undefined, membership),
    calculateFinancialSummary(society.id, currentMonth(), undefined, membership),
  ]); setFlats(f); setBills(b); setExpenses(e); setSummary(s); } catch (e) { Alert.alert("Dashboard loading failed", readable(e)); } })(); }, [society.id, membership.uid, refresh]);
  const approvedExpenses = expenses.filter(x => x.approvalStatus === "APPROVED");
  const totalExp = approvedExpenses.reduce((a, x) => a + x.amount, 0);
  return <ScrollView contentContainerStyle={styles.container}>
    <View style={styles.dashboardIntro}>
      <View style={styles.dashboardSocietyIcon}><Building2 size={24} color={theme.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.kicker}>SOCIETY OVERVIEW</Text>
        <Text style={styles.h2}>{society.name}</Text>
        <Text style={styles.muted}>{society.societyType === "MAHA_SOCIETY" ? "MahaSociety • Multiple wings" : "Residential Society"} • {society.city}</Text>
      </View>
      <Pressable
        style={styles.logoutIconButton}
        accessibilityRole="button"
        accessibilityLabel="Logout"
        hitSlop={10}
        onPress={async () => {
          try { await logout(); } catch (e) { Alert.alert("Logout failed", readable(e)); }
        }}
      >
        <LogOut size={17} color={theme.ink} />
      </Pressable>
    </View>
    <Text style={styles.greeting}>Welcome, {profile.name.split(" ")[0]}</Text>
    <Text style={styles.muted}>{membership.designation || membership.role} • {membership.memberType || "Member"}</Text>
    <View style={styles.stats}>
      {[
        ["Residential flats", flats.filter(f => f.status !== "REFUGE").length, Building2],
        ["Society balance", money(summary.closingBalance), Wallet],
      ].map(([label, value, Icon]: any) => (
        <View style={styles.stat} key={label}>
          <View style={styles.iconSoft}><Icon size={18} color={theme.primary} /></View>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.muted}>{label}</Text>
        </View>
      ))}
    </View>
    <Text style={styles.section}>This month</Text>
    <View style={styles.financialStrip}><Metric label="Income" value={money(summary.income)} /><Metric label="Expenses" value={money(summary.expenses)} /><Metric label="Balance" value={money(summary.closingBalance)} /></View>
    <Text style={styles.section}>Quick actions</Text>
    <View style={styles.actionGrid}><Action icon={<Receipt />} title="Maintenance & payments" onPress={() => go("maintenance")} /><Action icon={<Wallet />} title="Expenses" onPress={() => go("expenses")} /><Action icon={<Building2 />} title="Flats & residents" onPress={() => go("flats")} /><Action icon={<BarChart3 />} title="Reports & balances" onPress={() => go("reports")} /></View>
    <View style={styles.notice}><CheckCircle2 color={theme.green} /><View style={{ flex: 1 }}><Text style={styles.cardTitle}>Secure society access</Text><Text style={styles.muted}>Your data is restricted by society membership and role-based Firestore rules.</Text></View></View>
    {totalExp > 0 && <Text style={styles.small}>Approved expenses this month: {money(totalExp)}</Text>}
  </ScrollView>;
}

function FlatsScreen({ society, profile, membership, refresh, onRefresh }: { society: Society; profile: UserProfile; membership: Member; refresh: number; onRefresh: () => void }) {
  const [flats, setFlats] = useState<Flat[]>([]);
  const [wings, setWings] = useState<Wing[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Flat | null>(null);
  const [showWing, setShowWing] = useState(false);
  const { width: screenWidth } = useWindowDimensions();
  const perms = permissionsFor(membership);
  const load = () => Promise.all([getFlats(society.id, membership), getWings(society.id, membership)]).then(([f, w]) => { setFlats(f); setWings(w); });
  useEffect(() => { load(); }, [society.id, refresh]);
  const filtered = flats.filter(f => `${f.flatNumber} ${f.ownerName} ${f.tenantName} ${f.ownerPhone} ${f.tenantPhone}`.toLowerCase().includes(search.toLowerCase()));
  return <ScrollView contentContainerStyle={styles.container}>
    <Header title="Flats & residents" subtitle={`${wings.length} wing${wings.length === 1 ? "" : "s"} • ${flats.length} flats`} action={perms.manageBuilding && society.societyType === "MAHA_SOCIETY" ? <Pressable onPress={() => setShowWing(true)}><Plus color={theme.primary} /></Pressable> : null} />
    <View style={styles.search}><Search size={18} color={theme.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search flat, owner, tenant or mobile" style={{ flex: 1 }} /></View>
    {society.societyType === "MAHA_SOCIETY" && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}><FilterChip label="All wings" active={!search.startsWith("wing:")} onPress={() => setSearch("")} />{wings.map(w => <FilterChip key={w.id} label={w.name} active={false} onPress={() => setSearch(`wing:${w.name}`)} />)}</ScrollView>}
    {wings.map(w => <View style={styles.wingCard} key={w.id}><View style={styles.profileRow}><View style={styles.iconSoft}><Building2 color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{society.societyType === "STANDALONE" ? "Building" : `Wing ${w.name}`}</Text><Text style={styles.muted}>{w.floors} floors • {w.flatsPerFloor} flats / floor</Text></View><Text style={styles.amount}>{flats.filter(f => f.wingId === w.id).length}</Text></View></View>)}
    <View style={styles.flatGrid}>{filtered.slice(0, 150).map(f => <Pressable style={[styles.flatCard, { width: screenWidth >= 760 ? "48%" : "100%" }]} key={f.id} onPress={() => setSelected(f)}>
      <View style={styles.flatCardTop}><View style={styles.flatNo}><Text style={styles.flatText}>{f.flatNumber}</Text></View><StatusBadge label={f.status} /></View>
      <Text style={styles.flatCardName}>{f.ownerName || (f.tenantName ? f.tenantName : "Vacant")}</Text>
      <Text style={styles.muted}>{f.tenantName ? `Tenant: ${f.tenantName}` : "No active tenant"}</Text>
      <View style={styles.flatMeta}><Text style={styles.small}>Floor {f.floor}</Text><Text style={styles.small}>{society.societyType === "MAHA_SOCIETY" ? `Wing ${wings.find(w => w.id === f.wingId)?.name || f.wingId}` : "Building"}</Text></View>
      <View style={styles.flatCardFooter}><Text style={styles.small}>{f.maintenanceResponsibility === "TENANT" ? "Tenant pays" : f.maintenanceResponsibility === "OWNER_TENANT" ? "Owner + Tenant" : "Owner pays"}</Text><ChevronRight size={16} color={theme.muted} /></View>
    </Pressable>)}</View>
    {!filtered.length && <EmptyState title="No flats found" text="Try another search or add a building wing." />}
    <FlatEditModal visible={!!selected} flat={selected} society={society} profile={profile} canEdit={!!perms.manageResidents} onClose={() => setSelected(null)} onSaved={() => { setSelected(null); load(); onRefresh(); }} />
    <WingCreateModal visible={showWing} society={society} profile={profile} onClose={() => setShowWing(false)} onSaved={() => { setShowWing(false); load(); onRefresh(); }} />
  </ScrollView>;
}

function FlatEditModal({ visible, flat, society, profile, canEdit, onClose, onSaved }: { visible: boolean; flat: Flat | null; society: Society; profile: UserProfile; canEdit: boolean; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<Flat | null>(flat);
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm(flat), [flat]);
  if (!form) return null;
  const update = (key: keyof Flat, value: string) => setForm(x => x ? ({ ...x, [key]: value }) : x);
  const save = async () => { if (!canEdit) return; try { setBusy(true); await saveFlat(society.id, form, profile); onSaved(); } catch (e) { Alert.alert("Could not save flat", readable(e)); } finally { setBusy(false); } };
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modal}><ModalHeader title={`Flat ${form.flatNumber}`} onClose={onClose} /><ScrollView keyboardShouldPersistTaps="handled">
    <View style={styles.detailHero}><Text style={styles.detailNumber}>{form.flatNumber}</Text><Text style={styles.muted}>{society.societyType === "MAHA_SOCIETY" ? `Wing ${form.wingId}` : "Standalone building"} • Floor {form.floor}</Text></View>
    <Text style={styles.section}>Occupancy</Text><ChoiceRow options={[{ label: "Owner", value: "OWNER" }, { label: "Tenant", value: "TENANT" }, { label: "Vacant", value: "VACANT" }, { label: "Refuge", value: "REFUGE" }]} value={form.status} onChange={v => setForm(x => x ? ({ ...x, status: v as Flat["status"] }) : x)} />
    <Text style={styles.section}>Owner</Text><Field label="Name" value={form.ownerName} onChangeText={v => update("ownerName", v)} placeholder="Owner name" /><Field label="Mobile" value={form.ownerPhone} onChangeText={v => update("ownerPhone", v)} placeholder="Mobile" keyboardType="phone-pad" /><Field label="Email" value={form.ownerEmail || ""} onChangeText={v => update("ownerEmail", v)} placeholder="Email" keyboardType="email-address" /><Field label="Owner since" value={form.ownerSince || ""} onChangeText={v => update("ownerSince", v)} placeholder="YYYY-MM-DD" />
    <Text style={styles.section}>Tenant</Text><Field label="Name" value={form.tenantName} onChangeText={v => update("tenantName", v)} placeholder="Tenant name" /><Field label="Mobile" value={form.tenantPhone} onChangeText={v => update("tenantPhone", v)} placeholder="Mobile" keyboardType="phone-pad" /><Field label="Email" value={form.tenantEmail || ""} onChangeText={v => update("tenantEmail", v)} placeholder="Email" keyboardType="email-address" /><Field label="Move-in date" value={form.tenantMoveIn || ""} onChangeText={v => update("tenantMoveIn", v)} placeholder="YYYY-MM-DD" /><Field label="Move-out date" value={form.tenantMoveOut || ""} onChangeText={v => update("tenantMoveOut", v)} placeholder="YYYY-MM-DD" />
    <Text style={styles.section}>Maintenance responsibility</Text><ChoiceRow options={[{ label: "Owner pays", value: "OWNER" }, { label: "Tenant pays", value: "TENANT" }, { label: "Owner + Tenant", value: "OWNER_TENANT" }]} value={form.maintenanceResponsibility || "OWNER"} onChange={v => setForm(x => x ? ({ ...x, maintenanceResponsibility: v as Flat["maintenanceResponsibility"] }) : x)} />
    {canEdit && <Button title={busy ? "Saving…" : "Save flat"} onPress={save} disabled={busy} />}
    {!canEdit && <Text style={styles.helper}>You can view this flat, but your current role does not allow resident changes.</Text>}
  </ScrollView></SafeAreaView></Modal>;
}

function WingCreateModal({ visible, society, profile, onClose, onSaved }: { visible: boolean; society: Society; profile: UserProfile; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: "", floors: "5", flatsPerFloor: "4" });
  const [busy, setBusy] = useState(false);
  const create = async () => { const floors = Number(form.floors), flatsPerFloor = Number(form.flatsPerFloor); if (!form.name || floors < 1 || flatsPerFloor < 1) return Alert.alert("Invalid setup", "Enter wing name, floors and flats per floor."); try { setBusy(true); await createWingWithFlats(society.id, { name: form.name, floors, flatsPerFloor }, profile); onSaved(); } catch (e) { Alert.alert("Could not create wing", readable(e)); } finally { setBusy(false); } };
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modal}><ModalHeader title="Add wing" onClose={onClose} /><ScrollView><Field label="Wing name" value={form.name} onChangeText={v => setForm(x => ({ ...x, name: v }))} placeholder="B" /><View style={styles.row}><View style={{ flex: 1 }}><Field label="Floors" value={form.floors} onChangeText={v => setForm(x => ({ ...x, floors: v }))} keyboardType="number-pad" placeholder="5" /></View><View style={{ flex: 1 }}><Field label="Flats per floor" value={form.flatsPerFloor} onChangeText={v => setForm(x => ({ ...x, flatsPerFloor: v }))} keyboardType="number-pad" placeholder="4" /></View></View><Text style={styles.helper}>Flat numbers are generated as 101, 102… 201, 202… for each wing. Edit resident details afterwards.</Text><Button title={busy ? "Creating…" : "Create wing & flats"} onPress={create} disabled={busy} /></ScrollView></SafeAreaView></Modal>;
}

function MaintenanceScreen({ society, profile, membership, refresh, onRefresh }: { society: Society; profile: UserProfile; membership: Member; refresh: number; onRefresh: () => void }) {
  const [month, setMonth] = useState(currentMonth());
  const [bills, setBills] = useState<MaintenanceBill[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [rule, setRule] = useState<MaintenanceRule | null>(null);
  const [payments, setPayments] = useState<MaintenancePayment[]>([]);
  const [showRule, setShowRule] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(false);
  const activeMember = membership.status === "active";
  const perms = permissionsFor(membership);

  const expectedForFlat = (flat: Flat) => {
    if (!rule) return 0;
    const responsibility = flat.maintenanceResponsibility || rule.responsibility || "OWNER";
    if (responsibility === "TENANT") return Number(rule.tenantAmount || 0);
    if (responsibility === "OWNER_TENANT") return Number(rule.ownerAmount || 0) + Number(rule.tenantAmount || 0);
    return Number(rule.ownerAmount || 0);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [b, f, r] = await Promise.all([
        getMaintenanceBills(society.id, month, membership),
        getFlats(society.id, membership),
        getMaintenanceRule(society.id).catch(() => null),
      ]);
      setBills(b);
      setFlats(f.filter(x => x.status !== "REFUGE"));
      setRule(r);

      try {
        setPayments(await getMaintenancePayments(society.id, month, membership));
      } catch (e) {
        console.warn("[Maintenance] Payment history load failed", e);
        setPayments([]);
      }

    } catch (e) {
      console.error("[Maintenance] Load failed", e);
      Alert.alert("Maintenance loading failed", readable(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [society.id, membership.uid, membership.role, membership.wingId, membership.flatId, month, refresh]);

  const flatById = new Map(flats.map(f => [f.id, f]));
  const billByFlat = new Map(bills.map(b => [b.flatId, b]));

  const rows = flats
    .filter(flat => flat.status !== "REFUGE")
    .map(flat => {
      const bill = billByFlat.get(flat.id);
      const expected = Number(bill?.totalDue ?? expectedForFlat(flat));
      const collected = Number(bill?.paidAmount || 0);
      const remaining = Math.max(0, expected - collected);
      const isCollected = !!bill && collected > 0 && remaining <= 0;
      return { flat, bill, expected, collected, remaining, isCollected };
    });

  const eligibleRows = rows;
  const collectedRows = eligibleRows.filter(x => x.isCollected);
  const remainingRows = eligibleRows.filter(x => !x.isCollected);
  const collectedAmount = collectedRows.reduce((sum, x) => sum + x.collected, 0);
  const remainingFlatCount = Math.max(0, eligibleRows.length - collectedRows.length);

  return <ScrollView contentContainerStyle={styles.container}>
    <Header
      title="Maintenance"
      subtitle="Record maintenance only when money is actually received"
      action={activeMember ? <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Pressable onPress={() => setShowAdd(true)}><Plus color={theme.primary} size={22} /></Pressable>
        {perms.manageMaintenance && <Pressable onPress={() => setShowRule(true)}><Settings color={theme.primary} /></Pressable>}
      </View> : null}
    />

    <MonthSelector label="Collection month" value={month} onChange={setMonth} />

    {activeMember && <Button title="+ Record maintenance received" onPress={() => setShowAdd(true)} />}

    <View style={styles.maintenanceSummaryGrid}>
      <View style={[styles.maintenanceSummaryCard, { borderColor: "#BBF7D0" }]}>
        <View style={styles.maintenanceSummaryHeader}>
          <View style={[styles.maintenanceDot, { backgroundColor: theme.green }]} />
          <Text style={[styles.cardTitle, { color: theme.green }]}>Collected</Text>
        </View>
        <Text style={styles.summaryBig}>{collectedRows.length} flats</Text>
        <Text style={[styles.summaryMoney, { color: theme.green }]}>{money(collectedAmount)}</Text>
      </View>

     <View style={[styles.maintenanceSummaryCard,{ borderColor: "#FECACA" }]}>
        <View style={styles.maintenanceSummaryHeader}>
          <View style={[styles.maintenanceDot, { backgroundColor: theme.red }]} />
          <Text style={[styles.cardTitle, { color: theme.red }]}>Remaining</Text>
        </View>
        <Text style={[styles.summaryBig, { color: theme.red }]}>{remainingFlatCount} flats</Text>
        <Text style={styles.small}>Not collected yet</Text>
      </View>
    </View>

    {rule && <Text style={styles.small}>Configured monthly amount • Owner {money(rule.ownerAmount)} • Tenant {money(rule.tenantAmount)} • Late fee {money(rule.lateFee)}</Text>}
    {loading && <Text style={styles.small}>Refreshing {monthLabel(month)}…</Text>}

    <Text style={styles.section}>Collection status</Text>
    <View style={styles.maintenanceFlatGrid}>
      {eligibleRows.map(({ flat, collected }) => {
        const isCollected = collected > 0;
        const residentType = flat.tenantName ? "Tenant" : "Owner";
        const residentName = flat.tenantName || flat.ownerName || "Resident";
        return (
          <View
            key={flat.id}
            style={[
              styles.maintenanceFlatCard,
              {
                borderColor: isCollected ? "#BBF7D0" : "#FECACA",
                backgroundColor: isCollected ? "#F0FDF4" : "#FFF7F7",
              },
            ]}
          >
            <View style={styles.maintenanceFlatTop}>
              <View style={[styles.maintenanceFlatNumber, { backgroundColor: isCollected ? "#DCFCE7" : "#FEE2E2" }]}>
                <Text style={[styles.maintenanceFlatNumberText, { color: isCollected ? theme.green : theme.red }]}>
                  {flat.flatNumber}
                </Text>
              </View>
              <View style={[styles.collectionDot, { backgroundColor: isCollected ? theme.green : theme.red }]} />
            </View>
            <Text style={styles.maintenanceFlatFloor}>Floor {flat.floor}</Text>
            <Text style={styles.maintenanceFlatName} numberOfLines={1}>{residentName}</Text>
            <Text style={styles.maintenanceFlatType}>{residentType}</Text>
          </View>
        );
      })}
    </View>
    {!loading && !eligibleRows.length && <EmptyState title="No active flats" text={`No active flats are available for ${monthLabel(month)}.`} />}
    {!loading && eligibleRows.length > 0 && !remainingRows.length && <EmptyState title="All maintenance collected" text={`Every active flat is collected for ${monthLabel(month)}.`} />}

    <AddMaintenanceModal
      visible={showAdd}
      society={society}
      profile={profile}
      membership={membership}
      month={month}
      rule={rule}
      existingBills={bills}
      onClose={() => setShowAdd(false)}
      onSaved={() => { setShowAdd(false); load(); onRefresh(); }}
    />
    <MaintenanceRuleModal
      visible={showRule}
      rule={rule}
      society={society}
      profile={profile}
      onClose={() => setShowRule(false)}
      onSaved={() => { setShowRule(false); load(); }}
    />
  </ScrollView>;
}

const expectedAmount = (rule: MaintenanceRule, flat: Flat) => {
  const responsibility = flat.maintenanceResponsibility || rule.responsibility || "OWNER";
  if (responsibility === "TENANT") return Number(rule.tenantAmount || 0);
  if (responsibility === "OWNER_TENANT") return Number(rule.ownerAmount || 0) + Number(rule.tenantAmount || 0);
  return Number(rule.ownerAmount || 0);
};

function AddMaintenanceModal({ visible, society, profile, membership, month, rule, existingBills, onClose, onSaved }: {
  visible: boolean;
  society: Society;
  profile: UserProfile;
  membership: Member;
  month: string;
  rule: MaintenanceRule | null;
  existingBills: MaintenanceBill[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [flats, setFlats] = useState<Flat[]>([]);
  const [wings, setWings] = useState<Wing[]>([]);
  const [search, setSearch] = useState("");
  const [wingId, setWingId] = useState("");
  const [selected, setSelected] = useState<Flat | null>(null);
  const [baseAmount, setBaseAmount] = useState("");
  const [lateFee, setLateFee] = useState("");
  const [otherCharges, setOtherCharges] = useState("");
  const [discount, setDiscount] = useState("");
  const [receivedAmount, setReceivedAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<MaintenancePayment["paymentMode"]>("CASH");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [transactionId, setTransactionId] = useState("");
  const [previousOutstanding, setPreviousOutstanding] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      try {
        const [f, w] = await Promise.all([getFlats(society.id, membership), getWings(society.id, membership)]);
        setFlats(f.filter(x => x.status !== "REFUGE"));
        setWings(w);
      } catch (e) {
        Alert.alert("Could not load flats", readable(e));
      }
    })();
  }, [visible, society.id, membership.uid, membership.role, membership.wingId, membership.flatId]);

  useEffect(() => {
    if (!selected) return;
    const responsibility = selected.maintenanceResponsibility || rule?.responsibility || "OWNER";
    const suggested = responsibility === "TENANT"
      ? Number(rule?.tenantAmount || 0)
      : responsibility === "OWNER_TENANT"
        ? Number(rule?.ownerAmount || 0) + Number(rule?.tenantAmount || 0)
        : Number(rule?.ownerAmount || 0);
    setBaseAmount(String(suggested));
    setLateFee(String(rule?.lateFee || 0));
    setOtherCharges(String(rule?.otherChargeDefault || 0));
    setDiscount(String(rule?.discountDefault || 0));
    setReceivedAmount("");
    (async () => {
      try {
        const all = await getMaintenanceBills(society.id, undefined, membership);
        let latestMonth = "";
        let outstanding = 0;
        for (const bill of all) {
          if (bill.flatId !== selected.id || bill.month >= month) continue;
          if (bill.month > latestMonth) {
            latestMonth = bill.month;
            outstanding = Math.max(0, Number(bill.outstanding || 0));
          }
        }
        setPreviousOutstanding(outstanding);
      } catch {
        setPreviousOutstanding(0);
      }
    })();
  }, [selected?.id, month, rule?.ownerAmount, rule?.tenantAmount, rule?.responsibility, rule?.lateFee, rule?.otherChargeDefault, rule?.discountDefault]);

  useEffect(() => {
    if (!visible) {
      setSearch("");
      setWingId("");
      setSelected(null);
      setPreviousOutstanding(0);
      setReceivedAmount("");
      setTransactionId("");
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setPaymentMode("CASH");
    }
  }, [visible]);

  const filtered = flats.filter(f => {
    const matchesWing = !wingId || f.wingId === wingId;
    const text = `${f.flatNumber} ${f.ownerName} ${f.ownerPhone} ${f.tenantName} ${f.tenantPhone}`.toLowerCase();
    return matchesWing && text.includes(search.toLowerCase().trim());
  }).slice(0, 80);

  const alreadyAdded = selected ? existingBills.some(b => b.flatId === selected.id && b.month === month) : false;
  const totalDue = Math.max(0, Number(baseAmount || 0) + previousOutstanding + Number(lateFee || 0) + Number(otherCharges || 0) - Number(discount || 0));

  const save = async () => {
    if (!month || !/^\d{4}-\d{2}$/.test(month)) return Alert.alert("Invalid month", "Select a valid collection month.");
    if (!selected) return Alert.alert("Select flat", "Please select a flat before recording maintenance.");
    if (!rule) return Alert.alert("Maintenance configuration missing", "Please configure the monthly maintenance amount before recording a collection.");
    if (alreadyAdded) return Alert.alert("Already recorded", `Maintenance for ${monthLabel(month)} is already recorded for Flat ${selected.flatNumber}.`);
    const values = [baseAmount, lateFee, otherCharges, discount, receivedAmount].map(Number);
    if (values.some(v => !Number.isFinite(v) || v < 0)) return Alert.alert("Invalid amount", "Please enter valid non-negative amounts.");
    if (totalDue <= 0) return Alert.alert("Invalid maintenance amount", "The expected maintenance amount must be greater than ₹0.");
    const received = Number(receivedAmount || 0);
    if (received <= 0) return Alert.alert("Amount required", "Enter the amount actually received.");
    if (Math.abs(received - totalDue) > 0.01) return Alert.alert("Amount mismatch", `Enter exactly ${money(totalDue)} as the amount received.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) return Alert.alert("Invalid payment date", "Use YYYY-MM-DD.");
    if (paymentDate > new Date().toISOString().slice(0, 10)) return Alert.alert("Invalid payment date", "Payment date cannot be in the future.");
    if (!paymentMode) return Alert.alert("Payment method required", "Select how the money was received.");

    try {
      setBusy(true);
      await addMaintenanceBill(society.id, {
        wingId: selected.wingId,
        flatId: selected.id,
        month,
        baseAmount: Number(baseAmount || 0),
        lateFee: Number(lateFee || 0),
        otherCharges: Number(otherCharges || 0),
        discount: Number(discount || 0),
        receivedAmount: received,
        paymentMode,
        paymentDate,
        transactionId,
      }, profile);
      setBusy(false);
      onSaved();
      setTimeout(() => Alert.alert("Maintenance recorded", `${selected.flatNumber} • ${monthLabel(month)}\nReceived: ${money(received)}`), 0);
    } catch (e) {
      console.error("[Maintenance] Add failed", e);
      setBusy(false);
      Alert.alert("Could not record maintenance", readable(e));
    }
  };

  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={styles.modal}>
      <ModalHeader title="Record maintenance received" onClose={onClose} />
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.helper}>Record maintenance only after the money has actually been received. There is no separate collection approval step.</Text>
        <Field label="Collection month" value={month} onChangeText={() => {}} placeholder="YYYY-MM" />

        {society.societyType === "MAHA_SOCIETY" && <><Text style={styles.label}>Wing</Text><ChoiceRow options={[{ label: "All wings", value: "" }, ...wings.map(w => ({ label: w.name, value: w.id }))]} value={wingId} onChange={v => { setWingId(v); setSelected(null); }} /></>}

        <Text style={styles.label}>Search flat</Text>
        <View style={styles.search}><Search size={18} color={theme.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Flat, owner, tenant or mobile" style={{ flex: 1 }} /></View>

        <Text style={styles.label}>Select flat</Text>
        {filtered.map(f => <Pressable key={f.id} onPress={() => setSelected(f)} style={[styles.resultCard, selected?.id === f.id && styles.resultSelected]}>
          <View style={styles.flatNo}><Text style={styles.flatText}>{f.flatNumber}</Text></View>
          <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{f.ownerName || f.tenantName || "Vacant"}</Text><Text style={styles.muted}>{f.tenantName ? `Tenant: ${f.tenantName}` : "No active tenant"} • Floor {f.floor}</Text></View>
          {selected?.id === f.id && <Check color={theme.primary} />}
        </Pressable>)}
        {!filtered.length && <Text style={styles.helper}>No matching flats found.</Text>}

        {selected && <>
          <View style={styles.detailHero}>
            <Text style={styles.detailNumber}>{selected.flatNumber}</Text>
            <Text style={styles.muted}>{selected.ownerName || "No owner"}{selected.tenantName ? ` • Tenant: ${selected.tenantName}` : ""}</Text>
            {alreadyAdded && <Text style={{ color: theme.red, fontWeight: "800", marginTop: 8 }}>Already recorded for {monthLabel(month)}</Text>}
          </View>

          <Field label="Maintenance amount" value={baseAmount} onChangeText={setBaseAmount} keyboardType="number-pad" placeholder="0" />
          <Text style={styles.muted}>Previous remaining amount: {money(previousOutstanding)}</Text>
          <Field label="Late fee" value={lateFee} onChangeText={setLateFee} keyboardType="number-pad" placeholder="0" />
          <Field label="Other charges" value={otherCharges} onChangeText={setOtherCharges} keyboardType="number-pad" placeholder="0" />
          <Field label="Discount" value={discount} onChangeText={setDiscount} keyboardType="number-pad" placeholder="0" />

          <View style={styles.totalCard}>
            <Text style={styles.muted}>Amount to receive</Text>
            <Text style={styles.total}>{money(totalDue)}</Text>
            <Text style={styles.muted}>{monthLabel(month)}</Text>
          </View>

          <Field label="Amount received *" value={receivedAmount} onChangeText={setReceivedAmount} keyboardType="number-pad" placeholder={String(totalDue || 0)} />
          <Text style={styles.label}>Payment method *</Text>
          <ChoiceRow
            options={[
              { label: "Cash", value: "CASH" },
              { label: "UPI", value: "UPI" },
              { label: "Bank", value: "BANK_TRANSFER" },
              { label: "Cheque", value: "CHEQUE" },
              { label: "Online", value: "ONLINE" },
            ]}
            value={paymentMode}
            onChange={v => setPaymentMode(v as MaintenancePayment["paymentMode"])}
          />
          <Field label="Payment date *" value={paymentDate} onChangeText={setPaymentDate} placeholder="YYYY-MM-DD" />
          <Field label="Transaction / reference ID" value={transactionId} onChangeText={setTransactionId} placeholder="Optional" />

          <Button title={busy ? "Saving…" : "Save maintenance received"} onPress={save} disabled={busy || alreadyAdded} />
        </>}
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

function ExpensesScreen({ society, profile, membership, refresh, onRefresh }: { society: Society; profile: UserProfile; membership: Member; refresh: number; onRefresh: () => void }) {
  const [scope, setScope] = useState<"ALL" | "WING" | "MAHA_SOCIETY">("ALL");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [wings, setWings] = useState<Wing[]>([]);
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState<Expense | null>(null);
  const perms = permissionsFor(membership);
  const load = async () => { try { const [e, w] = await Promise.all([getExpenses(society.id, scope === "ALL" ? undefined : scope, membership), getWings(society.id, membership)]); setExpenses(e); setWings(w); } catch (e) { Alert.alert("Expense loading failed", readable(e)); } };
  useEffect(() => { load(); }, [society.id, scope, refresh]);
  const total = expenses.filter(e => e.approvalStatus === "APPROVED").reduce((a, x) => a + x.amount, 0);
  return <ScrollView contentContainerStyle={styles.container}>
    <Header title="Expenses" subtitle="Wing and MahaSociety common spending" action={perms.manageExpenses ? <Pressable onPress={() => setShow(true)}><Plus color={theme.primary} /></Pressable> : null} />
    <View style={styles.tabs}>{[{ label: "All", value: "ALL" }, { label: "Wing", value: "WING" }, { label: "Maha Common", value: "MAHA_SOCIETY" }].map(x => <Pressable key={x.value} onPress={() => setScope(x.value as any)} style={[styles.tab, scope === x.value && styles.tabActive]}><Text style={[styles.tabText, scope === x.value && styles.tabTextActive]}>{x.label}</Text></Pressable>)}</View>
    <View style={styles.totalCard}><Text style={styles.muted}>Approved expenses</Text><Text style={styles.total}>{money(total)}</Text><Text style={styles.muted}>{expenses.length} records • Add, edit, approve and void are audited</Text></View>
    {expenses.map(e => <Pressable key={e.id} style={styles.listRow} onPress={() => perms.manageExpenses && setEdit(e)}><View style={styles.iconSoft}><Wallet size={18} color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{e.description || e.category}</Text><Text style={styles.muted}>{e.scope === "MAHA_SOCIETY" ? "MahaSociety Common" : `Wing ${wings.find(w => w.id === e.wingId)?.name || ""}`} • {e.vendor || "No vendor"}</Text><Text style={styles.small}>{e.month} • {e.paymentMode}</Text></View><View style={{ alignItems: "flex-end", gap: 5 }}><Text style={styles.amount}>{money(e.amount)}</Text><StatusBadge label={e.approvalStatus} /></View></Pressable>)}
    {!expenses.length && <EmptyState title="No expenses" text="Add a Wing expense or a MahaSociety Common expense." />}
    <ExpenseModal visible={show || !!edit} expense={edit} society={society} profile={profile} membership={membership} onClose={() => { setShow(false); setEdit(null); }} onSaved={() => { setShow(false); setEdit(null); load(); onRefresh(); }} />
  </ScrollView>;
}

function ExpenseModal({ visible, expense, society, profile, membership, onClose, onSaved }: { visible: boolean; expense: Expense | null; society: Society; profile: UserProfile; membership: Member; onClose: () => void; onSaved: () => void }) {
  const [scope, setScope] = useState<"WING" | "MAHA_SOCIETY">(expense?.scope || (society.societyType === "MAHA_SOCIETY" ? "WING" : "MAHA_SOCIETY"));
  const [wings, setWings] = useState<Wing[]>([]);
  const [form, setForm] = useState({ wingId: expense?.wingId || "", expenseDate: expense?.expenseDate || new Date().toISOString().slice(0, 10), month: expense?.month || currentMonth(), category: expense?.category || "General", description: expense?.description || "", amount: String(expense?.amount || ""), vendor: expense?.vendor || "", paymentMode: expense?.paymentMode || "UPI", invoiceNumber: expense?.invoiceNumber || "", notes: expense?.notes || "", receiptUrl: expense?.receiptUrl || "" });
  const [busy, setBusy] = useState(false);
  const perms = permissionsFor(membership);
  useEffect(() => { getWings(society.id).then(setWings); }, [society.id]);
  useEffect(() => { if (expense) { setScope(expense.scope); setForm({ wingId: expense.wingId || "", expenseDate: expense.expenseDate, month: expense.month, category: expense.category, description: expense.description, amount: String(expense.amount), vendor: expense.vendor, paymentMode: expense.paymentMode, invoiceNumber: expense.invoiceNumber || "", notes: expense.notes || "", receiptUrl: expense.receiptUrl || "" }); } }, [expense]);
  const save = async () => {
    const amount = Number(form.amount);
    if (!form.description || amount <= 0) return Alert.alert("Invalid expense", "Description and a positive amount are required.");
    if (scope === "WING" && !form.wingId) return Alert.alert("Select wing", "Wing expense must be assigned to a wing.");
    try {
      setBusy(true);
      if (expense) await updateExpense(society.id, { ...expense, scope, wingId: scope === "WING" ? form.wingId : null, expenseDate: form.expenseDate, month: form.month, category: form.category, description: form.description, amount, vendor: form.vendor, paymentMode: form.paymentMode as any, invoiceNumber: form.invoiceNumber, notes: form.notes, receiptUrl: form.receiptUrl }, profile, "Expense edited from Society Connect");
      else await addExpense(society.id, { scope, wingId: scope === "WING" ? form.wingId : null, expenseDate: form.expenseDate, month: form.month, category: form.category, description: form.description, amount, vendor: form.vendor, paymentMode: form.paymentMode as any, invoiceNumber: form.invoiceNumber, notes: form.notes, receiptUrl: form.receiptUrl }, profile);
      onSaved();
    } catch (e) { Alert.alert("Could not save expense", readable(e)); } finally { setBusy(false); }
  };
  const approve = async () => { if (!expense) return; try { setBusy(true); await approveExpense(society.id, expense, profile); onSaved(); } catch (e) { Alert.alert("Approval failed", readable(e)); } finally { setBusy(false); } };
  const voidIt = async () => { if (!expense) return; Alert.alert("Void expense?", "The expense will remain in history but will no longer affect financial balances.", [{ text: "Cancel", style: "cancel" }, { text: "Void", style: "destructive", onPress: async () => { try { setBusy(true); await voidExpense(society.id, expense, profile, "Expense voided from Society Connect"); onSaved(); } catch (e) { Alert.alert("Void failed", readable(e)); } finally { setBusy(false); } } }]); };
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modal}><ModalHeader title={expense ? "Edit expense" : "Add expense"} onClose={onClose} /><ScrollView keyboardShouldPersistTaps="handled">
    <Text style={styles.label}>Expense scope</Text><ChoiceRow options={society.societyType === "MAHA_SOCIETY" ? [{ label: "Wing Expense", value: "WING" }, { label: "MahaSociety Common", value: "MAHA_SOCIETY" }] : [{ label: "Society Expense", value: "MAHA_SOCIETY" }]} value={scope} onChange={v => setScope(v as any)} />
    {scope === "WING" && <><Text style={styles.label}>Wing</Text><ChoiceRow options={wings.map(w => ({ label: w.name, value: w.id }))} value={form.wingId} onChange={v => setForm(x => ({ ...x, wingId: v }))} /></>}
    <Field label="Description *" value={form.description} onChangeText={v => setForm(x => ({ ...x, description: v }))} placeholder="Lift repair / security / common garden" />
    <Field label="Category" value={form.category} onChangeText={v => setForm(x => ({ ...x, category: v }))} placeholder="Repairs" />
    <Field label="Amount *" value={form.amount} onChangeText={v => setForm(x => ({ ...x, amount: v }))} placeholder="0" keyboardType="number-pad" />
    <Field label="Vendor / paid to" value={form.vendor} onChangeText={v => setForm(x => ({ ...x, vendor: v }))} placeholder="Vendor name" />
    <Text style={styles.label}>Payment mode</Text><ChoiceRow options={[{ label: "UPI", value: "UPI" }, { label: "Cash", value: "CASH" }, { label: "Bank", value: "BANK_TRANSFER" }, { label: "Cheque", value: "CHEQUE" }, { label: "Online", value: "ONLINE" }]} value={form.paymentMode} onChange={v => setForm(x => ({ ...x, paymentMode: v as any }))} />
    <Field label="Expense date" value={form.expenseDate} onChangeText={v => setForm(x => ({ ...x, expenseDate: v }))} placeholder="YYYY-MM-DD" /><Field label="Month" value={form.month} onChangeText={v => setForm(x => ({ ...x, month: v }))} placeholder="YYYY-MM" /><Field label="Invoice number" value={form.invoiceNumber} onChangeText={v => setForm(x => ({ ...x, invoiceNumber: v }))} placeholder="Optional" /><Field label="Receipt URL" value={form.receiptUrl} onChangeText={v => setForm(x => ({ ...x, receiptUrl: v }))} placeholder="Optional HTTPS URL" /><Field label="Notes" value={form.notes} onChangeText={v => setForm(x => ({ ...x, notes: v }))} placeholder="Reason / context for financial audit" />
    {expense && <View style={styles.notice}><ClipboardList size={18} color={theme.primary} /><Text style={styles.muted}>Changes are audited. Approved expenses update the corresponding financial transaction instead of silently deleting history.</Text></View>}
    <Button title={busy ? "Saving…" : expense ? "Save changes" : "Add expense"} onPress={save} disabled={busy} />
    {expense?.approvalStatus === "PENDING" && perms.approveExpenses && expense.addedBy !== profile.uid && <Button title="Approve expense" onPress={approve} disabled={busy} />}
    {expense && expense.approvalStatus !== "VOID" && perms.approveExpenses && <Pressable style={styles.dangerButton} onPress={voidIt}><Text style={styles.dangerText}>Void / cancel expense</Text></Pressable>}
  </ScrollView></SafeAreaView></Modal>;
}


function MaintenanceRuleModal({ visible, rule, society, profile, onClose, onSaved }: { visible: boolean; rule: MaintenanceRule | null; society: Society; profile: UserProfile; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<MaintenanceRule>(rule || { societyId: society.id, ownerAmount: 0, tenantAmount: 0, responsibility: "OWNER", lateFee: 0, lateFeeType: "FIXED", otherChargeDefault: 0, discountDefault: 0 });
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (rule) setForm(rule); }, [rule]);
  const save = async () => { try { setBusy(true); await saveMaintenanceRule(society.id, form, profile); onSaved(); } catch (e) { Alert.alert("Could not save rule", readable(e)); } finally { setBusy(false); } };
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modal}><ModalHeader title="Maintenance configuration" onClose={onClose} /><ScrollView><Text style={styles.helper}>Amounts are configurable. The app never assumes a fixed ₹2,000 or any other hard-coded maintenance amount.</Text><Field label="Owner maintenance" value={String(form.ownerAmount)} onChangeText={v => setForm(x => ({ ...x, ownerAmount: Number(v) || 0 }))} keyboardType="number-pad" placeholder="2000" /><Field label="Tenant maintenance" value={String(form.tenantAmount)} onChangeText={v => setForm(x => ({ ...x, tenantAmount: Number(v) || 0 }))} keyboardType="number-pad" placeholder="2500" /><Text style={styles.label}>Default responsibility</Text><ChoiceRow options={[{ label: "Owner pays", value: "OWNER" }, { label: "Tenant pays", value: "TENANT" }, { label: "Owner + Tenant", value: "OWNER_TENANT" }]} value={form.responsibility} onChange={v => setForm(x => ({ ...x, responsibility: v as MaintenanceRule["responsibility"] }))} /><Field label="Late fee" value={String(form.lateFee)} onChangeText={v => setForm(x => ({ ...x, lateFee: Number(v) || 0 }))} keyboardType="number-pad" placeholder="0" /><Text style={styles.label}>Late fee type</Text><ChoiceRow options={[{ label: "Fixed", value: "FIXED" }, { label: "Percent", value: "PERCENT" }]} value={form.lateFeeType} onChange={v => setForm(x => ({ ...x, lateFeeType: v as MaintenanceRule["lateFeeType"] }))} /><Field label="Default other charges" value={String(form.otherChargeDefault)} onChangeText={v => setForm(x => ({ ...x, otherChargeDefault: Number(v) || 0 }))} keyboardType="number-pad" placeholder="0" /><Field label="Default discount" value={String(form.discountDefault)} onChangeText={v => setForm(x => ({ ...x, discountDefault: Number(v) || 0 }))} keyboardType="number-pad" placeholder="0" /><Button title={busy ? "Saving…" : "Save configuration"} onPress={save} disabled={busy} /></ScrollView></SafeAreaView></Modal>;
}


function CommitteeScreen({ society, profile, membership, refresh }: { society: Society; profile: UserProfile; membership: Member; refresh: number }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);
  const [wings, setWings] = useState<Wing[]>([]);
  const [role, setRole] = useState<Member["role"]>("resident");
  const [wingId, setWingId] = useState("");
  const [designation, setDesignation] = useState("");
  const isAdmin = membership.role === "admin";

  const load = async () => {
    try {
      setMembers(await getMembers(society.id));
    } catch (e) {
      Alert.alert("People loading failed", readable(e));
    }
  };

  useEffect(() => {
    load();
  }, [society.id, refresh]);

  useEffect(() => {
    if (!isAdmin) return;
    getWings(society.id).then(setWings).catch(() => setWings([]));
  }, [society.id, isAdmin]);

  const openRoleEditor = (member: Member) => {
    if (!isAdmin) return;
    setSelectedMember(member);
    setRole(member.role);
    setDesignation(member.designation || "");
    setWingId(member.wingId || "");
  };

  const saveRole = async () => {
    if (!selectedMember) return;
    if (!isAdmin) {
      return Alert.alert("Admin only", "Only an Admin can assign or change member roles.");
    }
    if (role === "wing_rep" && !wingId) {
      return Alert.alert("Select wing", "Wing Representative must be assigned to a wing.");
    }

    try {
      setBusy(true);
      await updateMemberRole(
        society.id,
        selectedMember.uid,
        role,
        designation.trim() || undefined,
        role === "wing_rep" ? wingId : null,
        profile,
      );
      setSelectedMember(null);
      await load();
    } catch (e) {
      Alert.alert("Could not update role", readable(e));
    } finally {
      setBusy(false);
    }
  };

  const roleOptions: Array<{ label: string; value: Member["role"] }> = [
    { label: "Resident", value: "resident" },
    { label: "Admin", value: "admin" },
    { label: "Chairman", value: "chairman" },
    { label: "Secretary", value: "secretary" },
    { label: "Treasurer", value: "treasurer" },
    { label: "Accountant", value: "accountant" },
    { label: "Committee Member", value: "committee" },
    { label: "Wing Representative", value: "wing_rep" },
    { label: "Security / Staff", value: "security" },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Header
        title="People"
        subtitle={isAdmin ? "Select a joined member to assign a role" : "Joined members of this society"}
      />

      {members.map(member => (
        <Pressable
          key={member.uid}
          style={styles.person}
          onPress={() => openRoleEditor(member)}
          disabled={!isAdmin}
        >
          <Avatar name={member.name} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{member.name}</Text>
            <Text style={styles.muted}>
              {member.memberType || "Member"}
              {member.flatId ? ` • Flat ${member.flatId}` : ""}
              {member.wingId ? ` • Wing ${member.wingId}` : ""}
            </Text>
            <Text style={styles.small}>{member.email}{member.phone ? ` • ${member.phone}` : ""}</Text>
          </View>
          <StatusBadge label={(member.role || "resident").toUpperCase()} />
        </Pressable>
      ))}

      {!members.length && (
        <EmptyState
          title="No joined members"
          text="Members who join this society will appear here."
        />
      )}

      <View style={styles.notice}>
        <ShieldCheck color={theme.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Role access</Text>
          <Text style={styles.muted}>
            Joining a society gives a member resident access. Only the Admin can select a joined member and assign a management role.
          </Text>
        </View>
      </View>

      <Modal visible={!!selectedMember} animationType="slide" onRequestClose={() => !busy && setSelectedMember(null)}>
        <SafeAreaView style={styles.modal}>
          <ModalHeader title="Assign member role" onClose={() => !busy && setSelectedMember(null)} />
          <ScrollView keyboardShouldPersistTaps="handled">
            {selectedMember && (
              <View style={styles.detailHero}>
                <Avatar name={selectedMember.name} />
                <Text style={styles.detailNumber}>{selectedMember.name}</Text>
                <Text style={styles.muted}>{selectedMember.email}</Text>
                {selectedMember.flatId ? <Text style={styles.muted}>Flat: {selectedMember.flatId}</Text> : null}
              </View>
            )}

            <Text style={styles.label}>Role</Text>
            <ChoiceRow
              options={roleOptions}
              value={role}
              onChange={v => {
                const next = v as Member["role"];
                setRole(next);
                if (next !== "wing_rep") setWingId("");
              }}
            />

            <Field
              label="Designation"
              value={designation}
              onChangeText={setDesignation}
              placeholder="Optional"
            />

            {role === "wing_rep" && (
              <>
                <Text style={styles.label}>Wing *</Text>
                <ChoiceRow
                  options={wings.map(w => ({ label: w.name, value: w.id }))}
                  value={wingId}
                  onChange={setWingId}
                />
              </>
            )}

            <Text style={styles.helper}>
              Saving updates the existing society membership. No new user or duplicate member is created.
            </Text>

            <Button
              title={busy ? "Saving…" : "Save role"}
              onPress={saveRole}
              disabled={busy || !selectedMember}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </ScrollView>
  );
}

function ReportsScreen({ society, membership, refresh }: { society: Society; membership: Member; refresh: number }) {
  const emptySummary = { openingBalance: 0, income: 0, expenses: 0, closingBalance: 0, maintenanceGenerated: 0, maintenanceCollected: 0, maintenanceOutstanding: 0,maintenanceRemainingFlats:0 };
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(emptySummary);
  const [wingSummary, setWingSummary] = useState<Record<string, typeof emptySummary>>({});
  const [wings, setWings] = useState<Wing[]>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [tab, setTab] = useState<"financial" | "audit">("financial");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [s, w, a] = await Promise.all([
          calculateFinancialSummary(society.id, month, undefined, membership),
          getWings(society.id, membership),
          getAuditLogs(society.id),
        ]);
        if (cancelled) return;
        setSummary({ ...emptySummary, ...s });
        setWings(w);
        setAudit(a);

        const rows: Record<string, typeof emptySummary> = {};
        for (const wing of w) {
          rows[wing.id] = {
            ...emptySummary,
            ...(await calculateFinancialSummary(society.id, month, wing.id, membership)),
          };
        }
        if (!cancelled) setWingSummary(rows);
      } catch (e) {
        if (!cancelled) Alert.alert("Reports loading failed", readable(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [society.id, membership.uid, membership.role, membership.wingId, month, refresh]);

  return <ScrollView contentContainerStyle={styles.container}>
    <Header title="Reports" subtitle="Live monthly financial, maintenance and audit reporting" />
    <MonthSelector label="Report month" value={month} onChange={setMonth} />
    {loading && <Text style={styles.small}>Refreshing {monthLabel(month)}…</Text>}

    <View style={styles.totalCard}>
      <Text style={styles.muted}>Closing cash balance • {monthLabel(month)}</Text>
      <Text style={styles.total}>{money(summary.closingBalance)}</Text>
      <Text style={styles.muted}>Opening {money(summary.openingBalance)} • Cash received {money(summary.income)} • Expenses {money(summary.expenses)}</Text>
    </View>

    <View style={styles.financialStrip}>
      <Metric label="Collected balance" value={money(summary.maintenanceCollected)} />
<Metric
  label="Remaining"
  value={`${summary.maintenanceRemainingFlats} flats`}
/>    </View>

    <View style={[
    styles.report,
    { display: "none" },
  ]}>
      <Text style={styles.cardTitle}>Monthly maintenance collection</Text>
      <Text style={styles.muted}>{monthLabel(month)}</Text>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.small}>Collected</Text><Text style={styles.statValue}>{money(summary.maintenanceCollected)}</Text></View>
        <View style={styles.stat}><Text style={styles.small}>Remaining</Text><Text style={styles.statValue}>{money(summary.maintenanceOutstanding)}</Text></View>
      </View>
    </View>

    <View style={styles.tabs}>
      <Pressable onPress={() => setTab("financial")} style={[styles.tab, tab === "financial" && styles.tabActive]}>
        <Text style={[styles.tabText, tab === "financial" && styles.tabTextActive]}>Financial</Text>
      </Pressable>
      <Pressable onPress={() => setTab("audit")} style={[styles.tab, tab === "audit" && styles.tabActive]}>
        <Text style={[styles.tabText, tab === "audit" && styles.tabTextActive]}>Audit log</Text>
      </Pressable>
    </View>

    {tab === "financial" ? <>
      <Text style={styles.section}>{society.societyType === "MAHA_SOCIETY" ? "Wing balances" : "Society balance"}</Text>
      {wings.map(w => {
        const ws = wingSummary[w.id] || emptySummary;
        return <View style={styles.report} key={w.id}>
          <Text style={styles.cardTitle}>{society.societyType === "STANDALONE" ? "Building" : `Wing ${w.name}`}</Text>
          <Text style={styles.reportValue}>{money(ws.closingBalance)}</Text>
          <Text style={styles.muted}>Cash received {money(ws.income)} • Expenses {money(ws.expenses)}</Text>
          <Text style={styles.small}>Collected {money(ws.maintenanceCollected)} • Remaining {money(ws.maintenanceOutstanding)}</Text>
        </View>;
      })}
      {society.societyType === "MAHA_SOCIETY" && <View style={styles.report}>
        <Text style={styles.cardTitle}>MahaSociety Common layer</Text>
        <Text style={styles.reportValue}>{money(summary.closingBalance - Object.values(wingSummary).reduce<number>((sum, row) => sum + Number(row.closingBalance || 0), 0))}</Text>
        <Text style={styles.muted}>Consolidated less wing balances</Text>
      </View>}
    </> : <>{audit.slice(0, 80).map((a: any) => <View style={styles.auditRow} key={a.id}>
      <View style={styles.iconSoft}><ClipboardList size={16} color={theme.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{a.action} • {a.entity}</Text>
        <Text style={styles.muted}>{a.actorName} • {a.entityId}</Text>
        <Text style={styles.small}>{a.reason || "Recorded financial/system action"}</Text>
      </View>
    </View>)}</>}
  </ScrollView>;
}

function MonthSelector({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const options = recentMonths(24);

  return <>
    <Text style={styles.label}>{label}</Text>
    <Pressable style={styles.monthInput} onPress={() => setOpen(true)}>
      <Text style={styles.cardTitle}>{monthLabel(value)}</Text>
      <ChevronDown size={18} color={theme.muted} />
    </Pressable>

    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={styles.monthOverlay} onPress={() => setOpen(false)}>
        <Pressable style={styles.monthPickerCard} onPress={e => e.stopPropagation()}>
          <View style={styles.modalHead}>
            <View><Text style={styles.h3}>{label}</Text><Text style={styles.muted}>Select a monthly period</Text></View>
            <Pressable onPress={() => setOpen(false)}><Text style={styles.link}>Close</Text></Pressable>
          </View>
          <ScrollView style={{ maxHeight: 420 }}>
            {options.map(option => <Pressable key={option} onPress={() => { onChange(option); setOpen(false); }} style={[styles.monthOption, value === option && styles.monthOptionActive]}>
              <Text style={[styles.cardTitle, value === option && { color: theme.primary }]}>{monthLabel(option)}</Text>
              {value === option && <Check size={18} color={theme.primary} />}
            </Pressable>)}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  </>;
}

function Metric({ label, value }: { label: string; value: string }) { return <View style={{ flex: 1 }}><Text style={styles.muted}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }
function Action({ icon, title, onPress }: { icon: React.ReactElement; title: string; onPress: () => void }) { return <Pressable style={styles.action} onPress={onPress}><View style={styles.iconSoft}>{React.cloneElement(icon as React.ReactElement<any>, { size: 20, color: theme.primary })}</View><Text style={styles.cardTitle}>{title}</Text><ChevronRight size={17} color={theme.muted} /></Pressable>; }
function Header({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) { return <View style={styles.header}><View style={{ flex: 1 }}><Text style={styles.h2}>{title}</Text><Text style={styles.muted}>{subtitle}</Text></View>{action}</View>; }
function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) { return <View style={styles.modalHead}><Text style={styles.h3}>{title}</Text><Pressable onPress={onClose}><X color={theme.ink} /></Pressable></View>; }
function Avatar({ name }: { name: string }) { return <View style={styles.avatar}><Text style={styles.avatarText}>{initials(name)}</Text></View>; }
function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; secureTextEntry?: boolean; keyboardType?: any }) { return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9CA3AF" secureTextEntry={secureTextEntry} keyboardType={keyboardType} style={styles.input} autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"} /></View>; }
function Button({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) { return <Pressable disabled={disabled} onPress={onPress} style={[styles.button, disabled && { opacity: 0.55 }]}><Text style={styles.buttonText}>{title}</Text></Pressable>; }
function ChoiceRow({ options, value, onChange }: { options: Array<{ label: string; value: string }>; value: string; onChange: (value: string) => void }) { return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 13 }}>{options.map(o => <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.choice, value === o.value && styles.choiceActive]}><Text style={[styles.choiceText, value === o.value && styles.choiceTextActive]}>{o.label}</Text></Pressable>)}</ScrollView>; }
function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text></Pressable>; }
function StatusBadge({ label }: { label: string }) { const good = ["PAID", "APPROVED", "OWNER"].includes(label); const danger = ["OVERDUE", "REJECTED", "VOID", "CANCELLED"].includes(label); return <View style={[styles.badge, good && { backgroundColor: theme.softGreen }, danger && { backgroundColor: theme.softRed }]}><Text style={[styles.badgeText, good && { color: theme.green }, danger && { color: theme.red }]}>{label.replace(/_/g, " ")}</Text></View>; }
function EmptyState({ title, text }: { title: string; text: string }) { return <View style={styles.emptyHero}><ClipboardList size={36} color={theme.primary} /><Text style={styles.cardTitle}>{title}</Text><Text style={styles.mutedCenter}>{text}</Text></View>; }

const styles = StyleSheet.create({
  /* =========================
     HOME HEADER
  ========================= */

  homeHeader: {
    width: "100%",
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 28,
    backgroundColor: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },

  homeHeaderMobile: {
    height: 64,
    paddingHorizontal: 10,
  },

  homeLogoWrap: {
    width: 72,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },

  homeLogo: {
    width: 68,
    height: 56,
  },

  homeBrandText: {
    justifyContent: "center",
    marginLeft: 5,
    marginRight: 18,
  },

  homeBrandTitle: {
    fontSize: 20,
    lineHeight: 23,
    fontWeight: "800",
    color: "#FF3B81",
    letterSpacing: 0.5,
  },

  homeBrandSubtitle: {
    marginTop: 1,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "400",
    color: "#00D9FF",
    letterSpacing: 0.3,
  },

  homeBlissLogoWrap: {
    width: 92,
    height: 58,
    justifyContent: "center",
    alignItems: "center",
  },

  homeBlissLogo: {
    width: 88,
    height: 54,
  },

  homeLoginButton: {
    marginLeft: "auto",
    backgroundColor: "#FF3B81",
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 25,
  },

  homeLoginText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  /* =========================
     LANDING PAGE
  ========================= */

  landing: {
    flex: 1,
    backgroundColor: "#070708",
  },

  landingScroll: {
    paddingBottom: 30,
    backgroundColor: "#070708",
  },

  landingNav: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    minHeight: 76,
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
  },

  landingBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  landingBrandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F97316",
    alignItems: "center",
    justifyContent: "center",
  },

  landingBrandText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "900",
    lineHeight: 17,
  },

  landingBrandAccent: {
    color: "#FBBF24",
    fontSize: 17,
    fontWeight: "900",
    lineHeight: 17,
  },

  landingNavLinks: {
    flexDirection: "row",
    gap: 34,
    flex: 1,
    justifyContent: "center",
  },

  landingNavText: {
    color: "#D4D4D8",
    fontSize: 13,
    fontWeight: "700",
  },

  landingLogin: {
    backgroundColor: "#F97316",
    borderRadius: 24,
    paddingHorizontal: 19,
    paddingVertical: 11,
  },

  landingLoginText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
  },

  landingHero: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    minHeight: 570,
    paddingHorizontal: 24,
    paddingTop: 58,
    paddingBottom: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 36,
  },

  landingHeroMobile: {
    flexDirection: "column",
    paddingTop: 35,
    minHeight: 0,
  },

  landingHeroCopy: {
    flex: 1,
    zIndex: 2,
  },

  landingEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },

  landingEyebrowDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: "#F97316",
  },

  landingEyebrowText: {
    color: "#FDBA74",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.3,
  },

  landingTitle: {
    color: "#fff",
    fontSize: 57,
    lineHeight: 62,
    fontWeight: "900",
    letterSpacing: -2,
  },

  landingTitleMobile: {
    fontSize: 39,
    lineHeight: 44,
    letterSpacing: -1,
  },

  landingTitleAccent: {
    color: "#F97316",
  },

  landingDescription: {
    color: "#A1A1AA",
    fontSize: 17,
    lineHeight: 28,
    maxWidth: 600,
    marginTop: 22,
  },

  landingDescriptionStrong: {
    color: "#E4E4E7",
    fontWeight: "800",
  },

  landingActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
    marginTop: 29,
  },

  landingPrimaryButton: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F97316",
  },

  landingPrimaryText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
  },

  landingSecondaryButton: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "#3F3F46",
    alignItems: "center",
    justifyContent: "center",
  },

  landingSecondaryText: {
    color: "#E4E4E7",
    fontSize: 13,
    fontWeight: "800",
  },

  landingTrust: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
  },

  landingTrustText: {
    color: "#71717A",
    fontSize: 11,
  },

  landingVisual: {
    flex: 0.95,
    minHeight: 410,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  landingVisualMobile: {
    width: "100%",
    minHeight: 350,
  },

  landingGlow: {
    position: "absolute",
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#7C2D12",
    opacity: 0.22,
  },

  /* =========================
     DASHBOARD MOCK
  ========================= */

  dashboardMock: {
    width: "100%",
    maxWidth: 470,
    backgroundColor: "#111113",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 27,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 10,
    transform: [{ rotate: "1deg" }],
  },

  mockTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  mockLogoSmall: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F97316",
    alignItems: "center",
    justifyContent: "center",
  },

  mockBrand: {
    color: "#F4F4F5",
    fontSize: 12,
    fontWeight: "900",
  },

  mockSub: {
    color: "#71717A",
    fontSize: 9,
    marginTop: 1,
  },

  mockStatus: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: "#052E16",
  },

  mockStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: "#4ADE80",
  },

  mockStatusText: {
    color: "#86EFAC",
    fontSize: 8,
    fontWeight: "900",
  },

  mockBalance: {
    backgroundColor: "#18181B",
    borderRadius: 18,
    marginTop: 16,
    padding: 16,
  },

  mockLabel: {
    color: "#71717A",
    fontSize: 10,
  },

  mockAmount: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 4,
  },

  mockPositive: {
    color: "#86EFAC",
    fontSize: 9,
    fontWeight: "700",
    marginTop: 5,
  },

  mockGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 9,
  },

  mockCard: {
    flexBasis: "48%",
    flexGrow: 1,
    backgroundColor: "#18181B",
    borderRadius: 15,
    padding: 12,
  },

  mockValue: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 8,
  },

  mockCardLabel: {
    color: "#71717A",
    fontSize: 9,
    marginTop: 2,
  },

  mockProgress: {
    backgroundColor: "#18181B",
    borderRadius: 15,
    padding: 13,
    marginTop: 9,
  },

  mockProgressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  mockProgressTitle: {
    color: "#D4D4D8",
    fontSize: 10,
    fontWeight: "700",
  },

  mockProgressPercent: {
    color: "#FDBA74",
    fontSize: 10,
    fontWeight: "900",
  },

  mockProgressTrack: {
    height: 7,
    borderRadius: 99,
    backgroundColor: "#27272A",
    marginTop: 9,
    overflow: "hidden",
  },

  mockProgressFill: {
    width: "92%",
    height: "100%",
    backgroundColor: "#F97316",
    borderRadius: 99,
  },

  mockProgressSub: {
    color: "#71717A",
    fontSize: 8,
    marginTop: 6,
  },

  /* =========================
     LANDING STATS
  ========================= */

  landingStats: {
    width: "100%",
    maxWidth: 1130,
    alignSelf: "center",
    marginHorizontal: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#27272A",
    flexDirection: "row",
    flexWrap: "wrap",
    paddingVertical: 23,
  },

  landingStat: {
    flex: 1,
    minWidth: 150,
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  landingStatValue: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "900",
  },

  landingStatLabel: {
    color: "#71717A",
    fontSize: 10,
    marginTop: 4,
    textAlign: "center",
  },

  /* =========================
     PARTNERS
  ========================= */

  partnerSection: {
    width: "100%",
    maxWidth: 1050,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 55,
    alignItems: "center",
  },

  partnerEyebrow: {
    color: "#52525B",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 25,
  },

  partnerRow: {
    width: "100%",
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 34,
  },

  partnerRowMobile: {
    flexDirection: "column",
    gap: 20,
  },

  partnerDivider: {
    width: 1,
    height: 38,
    backgroundColor: "#27272A",
  },

  partnerLogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 155,
    justifyContent: "center",
  },

  partnerLogoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FBBF24",
    alignItems: "center",
    justifyContent: "center",
  },

  partnerLogoMarkSociety: {
    backgroundColor: "#F97316",
  },

  partnerLogoMarkTech7: {
    backgroundColor: "#4338CA",
  },

  blissMark: {
    color: "#111827",
    fontSize: 24,
    fontWeight: "900",
  },

  tech7Mark: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "900",
  },

  partnerName: {
    color: "#F4F4F5",
    fontSize: 15,
    fontWeight: "900",
  },

  partnerAccent: {
    color: "#F97316",
    fontSize: 13,
    fontWeight: "800",
  },

  /* =========================
     FEATURES
  ========================= */

  featureSection: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },

  featureHeading: {
    alignItems: "center",
    maxWidth: 700,
    alignSelf: "center",
  },

  featureEyebrow: {
    color: "#FDBA74",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  featureTitle: {
    color: "#fff",
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 10,
  },

  featureSubtitle: {
    color: "#71717A",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
  },

  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 30,
  },

  landingFeature: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 230,
    backgroundColor: "#111113",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 20,
    padding: 18,
  },

  landingFeatureIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#7C2D12",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  landingFeatureTitle: {
    color: "#F4F4F5",
    fontSize: 15,
    fontWeight: "900",
  },

  landingFeatureText: {
    color: "#71717A",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
  },

  /* =========================
     BOTTOM CTA
  ========================= */

  landingBottomCta: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    marginTop: 40,
    marginBottom: 50,
    padding: 24,
    marginHorizontal: 24,
    borderRadius: 23,
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#27272A",
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    flexWrap: "wrap",
  },

  bottomCtaTitle: {
    color: "#fff",
    fontSize: 23,
    fontWeight: "900",
  },

  bottomCtaText: {
    color: "#71717A",
    fontSize: 12,
    marginTop: 5,
  },

  landingFooter: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    borderTopWidth: 1,
    borderColor: "#27272A",
    paddingHorizontal: 24,
    paddingTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    flexWrap: "wrap",
  },

  footerBrandText: {
    color: "#E4E4E7",
    fontSize: 13,
    fontWeight: "900",
  },

  footerText: {
    color: "#52525B",
    fontSize: 10,
  },

  /* =========================
     AUTH
  ========================= */

  authBack: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginBottom: 12,
  },

  authBackText: {
    color: theme.primary,
    fontSize: 12,
    fontWeight: "800",
  },

  splash: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },

  /* =========================
     COMPACT HOME
  ========================= */

  landingCompact: {
    flex: 1,
    backgroundColor: "#0B0B0C",
  },

  landingCompactScroll: {
    paddingBottom: 18,
    backgroundColor: "#0B0B0C",
  },

  homeBrandFallback: {
    display: "none",
  },

  homeHero: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    minHeight: 350,
    paddingHorizontal: 22,
    paddingVertical: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 48,
  },

  homeHeroMobile: {
    minHeight: 0,
    paddingHorizontal: 18,
    paddingVertical: 42,
  },

  homeHeroCopy: {
    flex: 1,
  },

  homeEyebrow: {
    color: "#F97316",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1,
    marginBottom: 13,
  },

  homeTitle: {
    color: "#fff",
    fontSize: 48,
    lineHeight: 53,
    fontWeight: "900",
    letterSpacing: -1.5,
  },

  homeTitleMobile: {
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -0.8,
  },

  homeTitleAccent: {
    color: "#F97316",
  },

  homeDescription: {
    color: "#A1A1AA",
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 560,
    marginTop: 15,
  },

  homePrimaryButton: {
    marginTop: 22,
    alignSelf: "flex-start",
    backgroundColor: "#F97316",
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  homePrimaryText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
  },

  homePreview: {
    width: 340,
    backgroundColor: "#141416",
    borderWidth: 1,
    borderColor: "#29292E",
    borderRadius: 16,
    padding: 20,
  },

  homePreviewTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },

  homePreviewSub: {
    color: "#888891",
    fontSize: 12,
    marginTop: 4,
  },

  homePreviewLine: {
    height: 1,
    backgroundColor: "#29292E",
    marginVertical: 17,
  },

  homePreviewRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  homePreviewItem: {
    flex: 1,
    backgroundColor: "#1B1B1F",
    borderRadius: 10,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  homePreviewValue: {
    color: "#E4E4E7",
    fontSize: 12,
    fontWeight: "700",
  },

  homeFeaturesSection: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingVertical: 20,
  },

  homeSectionTitle: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 12,
  },

  homeFeatureRow: {
    flexDirection: "row",
    gap: 10,
  },

  homeFeatureRowMobile: {
    flexWrap: "wrap",
  },

  homeFeatureCard: {
    flex: 1,
    minWidth: 130,
    backgroundColor: "#141416",
    borderWidth: 1,
    borderColor: "#252529",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  homeFeatureIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#241914",
    alignItems: "center",
    justifyContent: "center",
  },

  homeFeatureText: {
    color: "#E4E4E7",
    fontSize: 12,
    fontWeight: "800",
    flexShrink: 1,
  },

  homeAbout: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingVertical: 22,
  },

  homeAboutTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },

  homeAboutText: {
    color: "#92929B",
    fontSize: 13,
    lineHeight: 20,
    maxWidth: 700,
    marginTop: 6,
  },

  homePartners: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#202024",
  },

  homePartnersLabel: {
    color: "#777780",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: 13,
  },

  homePartnerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
  },

  homePartnerRowMobile: {
    flexWrap: "wrap",
    gap: 16,
  },

  homePartnerLogo: {
    width: 150,
    height: 45,
  },

  homeFooter: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 5,
  },

  homeFooterBrand: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
  },

  homeFooterText: {
    color: "#777780",
    fontSize: 11,
    marginTop: 4,
  },

  homeCopyright: {
    color: "#55555C",
    fontSize: 10,
    marginTop: 9,
  },

  /* =========================
     BASIC / AUTH STYLES
  ========================= */

  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brand: {
    fontSize: 27,
    fontWeight: "800",
    color: theme.ink,
  },

  auth: {
    flex: 1,
    backgroundColor: theme.bg,
  },

  authInner: {
    padding: 24,
    paddingTop: 60,
    alignItems: "center",
  },

  h1: {
    fontSize: 31,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 16,
  },

  sub: {
    fontSize: 15,
    color: theme.muted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 24,
    maxWidth: 520,
  },

  authCard: {
    marginTop: 10,
    width: "100%",
    maxWidth: 520,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.border,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.ink,
  },

  switch: {
    textAlign: "center",
    color: theme.primary,
    fontWeight: "700",
    marginTop: 18,
  },

  foot: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 18,
    textAlign: "center",
  },

  /* =========================
     COMMON PAGE
  ========================= */

  page: {
    flex: 1,
    backgroundColor: theme.bg,
  },

  container: {
    padding: 18,
    paddingBottom: 120,
    maxWidth: 900,
    width: "100%",
    alignSelf: "center",
  },

  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  kicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: theme.primary,
  },

  h2: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.ink,
  },

  h3: {
    fontSize: 20,
    fontWeight: "800",
    color: theme.ink,
  },

  section: {
    fontSize: 17,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 22,
    marginBottom: 12,
  },

  muted: {
    fontSize: 13,
    color: theme.muted,
    lineHeight: 19,
  },

  mutedCenter: {
    fontSize: 13,
    color: theme.muted,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
  },

  small: {
    fontSize: 11,
    color: theme.muted,
    marginTop: 3,
  },

  link: {
    color: theme.primary,
    fontWeight: "800",
  },

  /* =========================
     SOCIETY
  ========================= */

  socCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontWeight: "800",
    color: theme.primary,
  },

  emptyHero: {
    marginTop: 24,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 26,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },

  button: {
    backgroundColor: theme.primary,
    borderRadius: 14,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },

  dangerButton: {
    borderWidth: 1,
    borderColor: theme.red,
    borderRadius: 14,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  dangerText: {
    color: theme.red,
    fontWeight: "800",
  },

  /* =========================
     MODAL / FORM
  ========================= */

  modal: {
    flex: 1,
    backgroundColor: theme.bg,
    padding: 18,
  },

  modalHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  field: {
    marginBottom: 13,
  },

  label: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.ink,
    marginBottom: 7,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    minHeight: 48,
    fontSize: 15,
    color: theme.ink,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  helper: {
    backgroundColor: theme.softOrange,
    padding: 12,
    borderRadius: 12,
    color: theme.orange,
    fontSize: 12,
    marginBottom: 14,
  },

  /* =========================
     APP
  ========================= */

  app: {
    flex: 1,
    backgroundColor: theme.bg,
  },

  societyBar: {
    minHeight: 64,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  societyBarIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  societyBarName: {
    fontSize: 14,
    fontWeight: "800",
    color: theme.ink,
  },

  societyBarMeta: {
    fontSize: 11,
    color: theme.muted,
    marginTop: 2,
  },

  societyBarAction: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fff",
  },

  societyBarActionText: {
    fontSize: 11,
    fontWeight: "700",
    color: theme.ink,
  },

  appBody: {
    flex: 1,
  },

  nav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 76,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: theme.border,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 9,
    paddingBottom: 8,
  },

  navItem: {
    alignItems: "center",
    gap: 3,
    minWidth: 52,
  },

  navText: {
    fontSize: 9,
    color: theme.muted,
  },

  floatingSociety: {
    position: "absolute",
    right: 15,
    bottom: 90,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },

  /* =========================
     DASHBOARD
  ========================= */

  dashboardIntro: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  dashboardSocietyIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  hero: {
    backgroundColor: "#fff",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.border,
  },

  cover: {
    height: 145,
    width: "100%",
  },

  coverPlaceholder: {
    height: 145,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },

  socLogo: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
    justifyContent: "center",
  },

  greeting: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 20,
  },

  stats: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  stat: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },

  statValue: {
    fontSize: 17,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 10,
  },

  iconSoft: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  actionGrid: {
    gap: 10,
  },

  action: {
    backgroundColor: "#fff",
    borderRadius: 17,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },

  notice: {
    marginTop: 18,
    backgroundColor: theme.softGreen,
    borderRadius: 18,
    padding: 15,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },

  /* =========================
     PEOPLE
  ========================= */

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  person: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },

  badge: {
    backgroundColor: theme.softBlue,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: theme.primary,
  },

  /* =========================
     TABS / PAYMENTS
  ========================= */

  tabs: {
    flexDirection: "row",
    backgroundColor: "#EDEFF4",
    borderRadius: 13,
    padding: 4,
    marginBottom: 14,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },

  tabActive: {
    backgroundColor: "#fff",
  },

  tabText: {
    fontSize: 11,
    color: theme.muted,
    fontWeight: "700",
  },

  tabTextActive: {
    color: theme.primary,
  },

  totalCard: {
    backgroundColor: theme.ink,
    borderRadius: 22,
    padding: 20,
    marginBottom: 12,
  },

  total: {
    fontSize: 30,
    fontWeight: "800",
    color: "#fff",
    marginVertical: 4,
  },

  listRow: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 8,
  },

  amount: {
    fontSize: 15,
    fontWeight: "800",
    color: theme.ink,
  },

  search: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  /* =========================
     WINGS / FLATS
  ========================= */

  wingCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 8,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },

  flatNo: {
    width: 52,
    height: 42,
    borderRadius: 11,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  flatText: {
    fontWeight: "800",
    color: theme.primary,
  },

  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: theme.softBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  /* =========================
     REPORTS
  ========================= */

  report: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 12,
  },

  reportValue: {
    fontSize: 28,
    fontWeight: "800",
    color: theme.ink,
    marginVertical: 5,
  },

  financialStrip: {
    backgroundColor: "#fff",
    alignItems: "center",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginTop: 10,
  },

  metricValue: {
    fontSize: 17,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 4,
  },

  choice: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 8,
  },

  choiceActive: {
    backgroundColor: theme.softBlue,
    borderColor: theme.primary,
  },

  choiceText: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: "700",
  },

  choiceTextActive: {
    color: theme.primary,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 8,
  },

  chipActive: {
    backgroundColor: theme.softBlue,
    borderColor: theme.primary,
  },

  chipText: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: "700",
  },

  chipTextActive: {
    color: theme.primary,
  },

  /* =========================
     RESULTS
  ========================= */

  resultCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 8,
  },

  resultSelected: {
    borderColor: theme.primary,
    backgroundColor: theme.softBlue,
  },

  detailHero: {
    backgroundColor: theme.softBlue,
    borderRadius: 20,
    padding: 20,
    marginBottom: 6,
  },

  detailNumber: {
    fontSize: 32,
    fontWeight: "900",
    color: theme.primary,
  },

  auditRow: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },

  monthRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 12,
  },

  /* =========================
     MAINTENANCE
  ========================= */

  maintenanceSummaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 14,
  },

  maintenanceSummaryCard: {
    flexGrow: 1,
    flexBasis: "46%",
    minWidth: 160,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },

  maintenanceSummaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  maintenanceDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
  },

  summaryBig: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 2,
  },

  summaryMoney: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 5,
  },

  collectedBadge: {
    backgroundColor: theme.softGreen,
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  collectedBadgeText: {
    color: theme.green,
    fontSize: 10,
    fontWeight: "800",
  },

  remainingBadge: {
    backgroundColor: theme.softRed,
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  remainingBadgeText: {
    color: theme.red,
    fontSize: 10,
    fontWeight: "800",
  },

  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 15,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
  },

  historyAmount: {
    fontSize: 13,
    fontWeight: "800",
    marginTop: 2,
  },

  monthInput: {
    width: "100%",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 13,
    minHeight: 52,
    paddingHorizontal: 14,
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  monthOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    padding: 18,
  },

  monthPickerCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },

  monthOption: {
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: 13,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: theme.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  monthOptionActive: {
    backgroundColor: theme.softBlue,
    borderColor: theme.primary,
  },

  /* =========================
     ERRORS
  ========================= */

  errorBox: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },

  /* =========================
     FLAT CARDS
  ========================= */

  flatGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  flatCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },

  flatCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  flatCardName: {
    fontSize: 17,
    fontWeight: "800",
    color: theme.ink,
    marginBottom: 3,
  },

  flatMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  flatCardFooter: {
    borderTopWidth: 1,
    borderColor: theme.border,
    marginTop: 12,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  /* =========================
     MAINTENANCE FLATS
  ========================= */

  maintenanceGrid: {
    gap: 10,
  },

  maintenanceFlatGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },

  maintenanceFlatCard: {
    width: "31.8%",
    minWidth: 112,
    borderRadius: 13,
    borderWidth: 1,
    padding: 9,
    minHeight: 105,
  },

  maintenanceFlatTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  maintenanceFlatNumber: {
    minWidth: 42,
    height: 30,
    paddingHorizontal: 7,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  maintenanceFlatNumberText: {
    fontSize: 11,
    fontWeight: "900",
  },

  collectionDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },

  maintenanceFlatFloor: {
    fontSize: 9,
    color: theme.muted,
    marginTop: 6,
  },

  maintenanceFlatName: {
    fontSize: 11,
    fontWeight: "800",
    color: theme.ink,
    marginTop: 2,
  },

  maintenanceFlatType: {
    fontSize: 9,
    color: theme.muted,
    marginTop: 1,
  },

  maintenanceCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 10,
  },

  maintenanceCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  maintenanceName: {
    fontSize: 16,
    fontWeight: "800",
    color: theme.ink,
    marginBottom: 2,
  },

  maintenanceAmounts: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },

  maintenanceAmount: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: 12,
    padding: 10,
  },

  collectButton: {
    backgroundColor: theme.primary,
    borderRadius: 13,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },

  logoutIconButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: theme.bg,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
    justifyContent: "center",
  },
});