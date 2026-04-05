"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Menu, Transition } from "@headlessui/react";
import { ChevronDown, Calculator, Globe, Server } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function ToolsDropdown() {
  const { t } = useLanguage();

  const tools = [
    {
      name: t.tools.ipv4.title,
      href: "/tools/ip-calculator?tab=ipv4",
      icon: Calculator,
      description: "Calculate subnets & masks",
    },
    {
      name: t.tools.ipv6.title,
      href: "/tools/ip-calculator?tab=ipv6",
      icon: Globe,
      description: "Expand & compress IPv6",
    },
  ];

  return (
    <Menu as="div" className="relative inline-block text-left">
      <div>
        <Menu.Button className="group inline-flex items-center gap-1 text-gray-300 hover:text-primary transition-colors font-medium">
          <span>{t.nav.tools}</span>
          <ChevronDown
            className="h-4 w-4 text-gray-400 group-hover:text-primary transition-colors"
            aria-hidden="true"
          />
        </Menu.Button>
      </div>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute left-1/2 -translate-x-1/2 mt-4 w-72 origin-top-right divide-y divide-gray-700 rounded-xl bg-[#161E2E] border border-slate-700 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden">
          <div className="p-1">
            {tools.map((tool) => (
              <Menu.Item key={tool.name}>
                {({ active }) => (
                  <Link
                    href={tool.href}
                    className={`${
                      active ? "bg-slate-800 text-primary" : "text-gray-200"
                    } group flex items-start gap-3 w-full rounded-lg px-3 py-3 text-sm transition-colors`}
                  >
                    <div
                      className={`p-2 rounded-lg ${active ? "bg-primary/10 text-primary" : "bg-slate-800 text-slate-400"}`}
                    >
                      <tool.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">{tool.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {tool.description}
                      </div>
                    </div>
                  </Link>
                )}
              </Menu.Item>
            ))}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
