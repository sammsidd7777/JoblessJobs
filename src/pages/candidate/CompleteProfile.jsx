import { useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Circle,
  FileText,
  GraduationCap,
  Plus,
  Save,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import {
  useAddEducationMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadProfileImgMutation,
  useUploadResumeMutation,
} from "../../RTK/AuthService";
import { useUploadImageMutation } from "../../RTK/GlobalUploadService";
import Seo from "../../components/common/Seo";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CompleteProfile = () => {
  const { data: profileData, isLoading, isError, refetch } = useGetProfileQuery();

  const [updateProfile, { isLoading: isSavingBasic }] =
    useUpdateProfileMutation();
  const [uploadImage, { isLoading: isUploadingImg }] =
    useUploadImageMutation();
  const [uploadProfileImg, { isLoading: isSavingImg }] =
    useUploadProfileImgMutation();
  const [uploadResume, { isLoading: isUploadingResume }] =
    useUploadResumeMutation();
  const [addEducation, { isLoading: isAddingEdu }] =
    useAddEducationMutation();

  const user = profileData?.user;
  const profileScore = Math.min(
    Math.max(Number(profileData?.profileScore) || 0, 0),
    100
  );

  // Basic Info & Skills state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState([]);
  const [skillDraft, setSkillDraft] = useState("");

  // Education state
  const [degree, setDegree] = useState("");
  const [institute, setInstitute] = useState("");
  const [completeYear, setCompleteYear] = useState("");

  // Feedback banner
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
      setSkills(Array.isArray(user.skills) ? user.skills : []);
    }
  }, [user]);

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
  };

  const handleAddSkill = () => {
    const trimmed = skillDraft.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setSkillDraft("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSaveBasic = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const pending = skillDraft.trim();
    let finalSkills = skills;
    if (
      pending &&
      !skills.some((s) => s.toLowerCase() === pending.toLowerCase())
    ) {
      finalSkills = [...skills, pending];
      setSkills(finalSkills);
      setSkillDraft("");
    }

    if (!name.trim() || !phone.trim() || !bio.trim() || finalSkills.length === 0) {
      showFeedback(
        "error",
        "Please fill in Name, Phone, Bio, and at least one Skill."
      );
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        skills: finalSkills,
      }).unwrap();
      await refetch();
      showFeedback("success", "Basic details & skills saved!");
    } catch (err) {
      showFeedback(
        "error",
        err?.data?.message || "Failed to update profile details."
      );
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("image", file);
      const uploadRes = await uploadImage(formData).unwrap();
      const imageUrl =
        uploadRes?.url || uploadRes?.image || uploadRes?.data?.url;

      if (!imageUrl) {
        throw new Error("Image URL not returned");
      }

      await uploadProfileImg({ url: imageUrl }).unwrap();
      await refetch();
      showFeedback("success", "Profile picture updated!");
    } catch (err) {
      showFeedback(
        "error",
        err?.data?.message || "Failed to upload profile picture."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      await uploadResume(formData).unwrap();
      await refetch();
      showFeedback("success", "Resume uploaded successfully!");
    } catch (err) {
      showFeedback(
        "error",
        err?.data?.message || "Failed to upload resume."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!degree.trim() || !institute.trim()) {
      showFeedback("error", "Degree and Institute are required.");
      return;
    }

    try {
      await addEducation({
        degree: degree.trim(),
        institute: institute.trim(),
        completeYear: completeYear ? Number(completeYear) : undefined,
      }).unwrap();
      setDegree("");
      setInstitute("");
      setCompleteYear("");
      await refetch();
      showFeedback("success", "Education added successfully!");
    } catch (err) {
      showFeedback(
        "error",
        err?.data?.message || "Failed to add education."
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
        Unable to load your profile. Please refresh and try again.
      </div>
    );
  }

  const checklist = [
    { label: "Full Name", done: Boolean(user.name) },
    { label: "Email Address", done: Boolean(user.email) },
    { label: "Phone Number", done: Boolean(user.phone) },
    { label: "Bio / Summary", done: Boolean(user.bio?.trim()) },
    { label: "Skills", done: Boolean(user.skills?.length > 0) },
    { label: "Resume", done: Boolean(user.resume) },
    { label: "Education Details", done: Boolean(user.educations?.length > 0) },
    { label: "Profile Picture", done: Boolean(user.profilePic) },
    { label: "Role", done: Boolean(user.role) },
  ];

  const profilePicSrc = user.profilePic
    ? user.profilePic.startsWith("http")
      ? user.profilePic
      : `${API_URL}${user.profilePic.startsWith("/") ? "" : "/"}${user.profilePic}`
    : null;

  const initials = (user.name || "U")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Seo title="Complete Profile" noindex />

      {/* HEADER + PROGRESS */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
              <Sparkles size={14} />
              <span>Profile Setup</span>
            </div>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">
              Complete Your Profile
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Fill in all mandatory fields below to reach 100% profile completion and boost your job matches.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl bg-white/15 px-5 py-3 text-center backdrop-blur-sm">
            <p className="text-xs font-medium text-blue-100">Completion</p>
            <p className="text-3xl font-black">{profileScore}%</p>
          </div>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-all duration-500"
            style={{ width: `${profileScore}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {checklist.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                item.done
                  ? "bg-white/20 text-white"
                  : "bg-black/15 text-blue-100"
              }`}
            >
              {item.done ? (
                <CheckCircle2 size={14} className="shrink-0 text-emerald-300" />
              ) : (
                <Circle size={14} className="shrink-0 text-blue-200/70" />
              )}
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT COLUMN: PICTURE + RESUME */}
        <div className="space-y-6">
          {/* PROFILE PICTURE */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Camera size={18} className="text-blue-600" />
              <span>Profile Picture *</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Upload a clear photo (JPG, PNG, or WebP).
            </p>

            <div className="mt-5 flex flex-col items-center gap-4">
              {profilePicSrc ? (
                <img
                  src={profilePicSrc}
                  alt={user.name}
                  className="h-24 w-24 rounded-full border-2 border-blue-500 object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-2xl font-black text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                  {initials}
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700">
                <Upload size={15} />
                <span>
                  {isUploadingImg || isSavingImg
                    ? "Uploading..."
                    : user.profilePic
                    ? "Change Picture"
                    : "Upload Picture"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={isUploadingImg || isSavingImg}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          {/* RESUME UPLOAD */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <FileText size={18} className="text-blue-600" />
              <span>Resume *</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Upload your latest resume (PDF, DOC, or DOCX).
            </p>

            {user.resume ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800">
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {user.resume.split("/").pop()}
                </p>
                <a
                  href={`${API_URL}/${user.resume}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-block text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  View Current Resume
                </a>
              </div>
            ) : (
              <p className="mt-3 text-xs font-medium text-amber-600 dark:text-amber-400">
                No resume uploaded yet.
              </p>
            )}

            <label className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
              <Upload size={15} />
              <span>
                {isUploadingResume
                  ? "Uploading..."
                  : user.resume
                  ? "Replace Resume"
                  : "Upload Resume"}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeChange}
                disabled={isUploadingResume}
                className="hidden"
              />
            </label>
          </section>
        </div>

        {/* RIGHT COLUMN: BASIC INFO, SKILLS & EDUCATION */}
        <div className="space-y-6 lg:col-span-2">
          {/* BASIC INFO & SKILLS */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <UserRound size={18} className="text-blue-600" />
              <span>Personal Details & Skills *</span>
            </h2>

            <form onSubmit={handleSaveBasic} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email || ""}
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Account Role *
                  </label>
                  <input
                    type="text"
                    disabled
                    value={(user.role || "user").toUpperCase()}
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Bio / Summary *
                </label>
                <textarea
                  rows={3}
                  required
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short summary about your background and career goals..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Skills * ({skills.length})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Type a skill (e.g. React, Node.js) and press Enter"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                  >
                    <Plus size={15} />
                    <span>Add</span>
                  </button>
                </div>

                {skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="rounded p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-800 dark:hover:bg-blue-900"
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingBasic}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save size={16} />
                  <span>
                    {isSavingBasic ? "Saving..." : "Save Personal Details"}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* EDUCATION DETAILS */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <GraduationCap size={18} className="text-blue-600" />
              <span>Education Details *</span>
            </h2>

            {user.educations?.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {user.educations.map((edu, idx) => (
                  <div
                    key={edu._id || idx}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {edu.institute}
                      </p>
                    </div>
                    {edu.completeYear && (
                      <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
                        {edu.completeYear}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddEducation} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Degree *
                  </label>
                  <input
                    type="text"
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g. B.Tech, BCA, MBA"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Institute *
                  </label>
                  <input
                    type="text"
                    required
                    value={institute}
                    onChange={(e) => setInstitute(e.target.value)}
                    placeholder="University / College name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Completion Year
                  </label>
                  <input
                    type="number"
                    min="1950"
                    max="2035"
                    value={completeYear}
                    onChange={(e) => setCompleteYear(e.target.value)}
                    placeholder="e.g. 2025"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isAddingEdu}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  <Plus size={16} />
                  <span>{isAddingEdu ? "Adding..." : "Add Education"}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
