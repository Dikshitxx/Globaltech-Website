import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const db = prisma as unknown as PrismaClient;

export type PublicClient = {
  id: number;
  name: string;
  logo: string;
  logoAlt: string;
};

export type PublicTestimonial = {
  id: string;
  quote: string;
  clientName: string;
  position?: string;
  company?: string;
  avatarUrl?: string;
  companyLogo?: string;
  clientType?: string;
  city?: string;
  lat?: number;
  lng?: number;
  featured: boolean;
  sample: boolean;
};

export async function getActiveClients(options: {
  featuredOnly?: boolean;
  clientsPageOnly?: boolean;
} = {}): Promise<PublicClient[]> {
  const rows = await db.client.findMany({
    where: {
      active: true,
      ...(options.featuredOnly ? { featured: true } : {}),
      ...(options.clientsPageOnly ? { onClientsPage: true } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, name: true, logo: true, logoAlt: true },
  });
  return rows.map((client) => ({
    ...client,
    logoAlt: client.logoAlt || `${client.name} logo`,
  }));
}

export async function getActiveTestimonials(options: {
  featuredOnly?: boolean;
} = {}): Promise<PublicTestimonial[]> {
  const rows = await db.testimonial.findMany({
    where: {
      status: "APPROVED",
      active: true,
      ...(options.featuredOnly ? { featured: true } : {}),
    },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      quote: true,
      clientName: true,
      position: true,
      company: true,
      avatarUrl: true,
      companyLogo: true,
      clientType: true,
      city: true,
      latitude: true,
      longitude: true,
      featured: true,
      sample: true,
    },
  });
  return rows.map((testimonial) => ({
    id: String(testimonial.id),
    quote: testimonial.quote,
    clientName: testimonial.clientName,
    position: testimonial.position || undefined,
    company: testimonial.company || undefined,
    avatarUrl: testimonial.avatarUrl || undefined,
    companyLogo: testimonial.companyLogo || undefined,
    clientType: testimonial.clientType || undefined,
    city: testimonial.city || undefined,
    lat: testimonial.latitude ?? undefined,
    lng: testimonial.longitude ?? undefined,
    featured: testimonial.featured,
    sample: testimonial.sample,
  }));
}

export async function getTestimonialsByOriginTag(originTag: string): Promise<PublicTestimonial[]> {
  const rows = await db.testimonial.findMany({
    where: { originTag, status: "APPROVED", active: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      quote: true,
      clientName: true,
      position: true,
      company: true,
      avatarUrl: true,
      companyLogo: true,
      clientType: true,
      city: true,
      latitude: true,
      longitude: true,
      featured: true,
      sample: true,
    },
  });
  return rows.map((testimonial) => ({
    id: String(testimonial.id),
    quote: testimonial.quote,
    clientName: testimonial.clientName,
    position: testimonial.position || undefined,
    company: testimonial.company || undefined,
    avatarUrl: testimonial.avatarUrl || undefined,
    companyLogo: testimonial.companyLogo || undefined,
    clientType: testimonial.clientType || undefined,
    city: testimonial.city || undefined,
    lat: testimonial.latitude ?? undefined,
    lng: testimonial.longitude ?? undefined,
    featured: testimonial.featured,
    sample: testimonial.sample,
  }));
}
