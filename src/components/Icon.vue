<script setup lang="ts">
import { computed } from 'vue';
import {
  LayoutDashboard,
  LayoutGrid,
  Users,
  FileText,
  Kanban,
  MessageSquare,
  Mail,
  Calendar,
  Layers,
  Table,
  ClipboardList,
  UserCircle,
  Settings,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  PieChart,
  ShoppingCart,
  MapPin,
  BarChart3,
  KeyRound,
  ScrollText,
  ToggleRight,
  Activity,
  FolderOpen,
  Bell,
  Palette,
  Upload,
  Webhook,
  Briefcase,
  LogIn,
  UserPlus,
  LockKeyhole,
  Smartphone,
  ShieldBan,
  ServerCrash,
  Wrench,
  Circle
} from '@lucide/vue';

const props = defineProps<{
  name: string;
  size?: number;
  strokeWidth?: number;
}>();

const map: Record<string, unknown> = {
  LayoutDashboard,
  LayoutGrid,
  Users,
  FileText,
  Kanban,
  MessageSquare,
  Mail,
  Calendar,
  Layers,
  Table,
  ClipboardList,
  UserCircle,
  Settings,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  PieChart,
  ShoppingCart,
  MapPin,
  BarChart3,
  KeyRound,
  ScrollText,
  ToggleRight,
  Activity,
  FolderOpen,
  Bell,
  Palette,
  Upload,
  Webhook,
  Briefcase,
  LogIn,
  UserPlus,
  LockKeyhole,
  Smartphone,
  ShieldBan,
  ServerCrash,
  Wrench
};

const comp = computed(() => map[props.name] || Circle);
</script>

<template>
  <component :is="comp" :size="size ?? 17" :stroke-width="strokeWidth ?? 1.75" class="shrink-0" />
</template>
