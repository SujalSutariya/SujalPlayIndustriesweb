import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  Images,
  Inbox,
  Activity,
  PanelLeft,
  Menu,
  X,
  ChevronDown,
  LogOut,
  RefreshCw,
  Box,
  Layers,
  MapPin,
  Upload,
  ArrowUpRight,
  CalendarDays,
  FileImage,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/apiClient";
import { branding } from "../../config/branding";
import "./Dashboard.css";

const nav = [
  ["Overview", LayoutDashboard, "dashboard.view"],
  ["Media library", Images, "media.view"],
  ["Enquiries", Inbox, "enquiries.view"],
  ["Activity log", Activity, "audit.view"],
];
const metrics = [
  ["products", "Products", Box, "products.view"],
  ["categories", "Categories", Layers, "categories.view"],
  ["projects", "Projects", MapPin, "projects.manage"],
  ["media", "Media files", Images, "media.view"],
  ["drafts", "Private drafts", FileImage, "media.view"],
  ["enquiries", "Enquiries", Inbox, "enquiries.view"],
  ["newEnquiries", "New enquiries", Inbox, "enquiries.view"],