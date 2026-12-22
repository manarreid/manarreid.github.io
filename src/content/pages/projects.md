---
title: "Projects"
description: "Networks, operating systems and notes I have built while learning."
---

## NeoLink multi-site enterprise network

A three-site network in Cisco Packet Tracer: a headquarters and two branches connected over a WAN. It uses multi-area OSPF, eight department VLANs, centralized DHCP with relay, DNS, extended ACLs, port security, DHCP snooping, NAT/PAT, a GRE tunnel, voice and wireless networks, and SSH-only management. The report documents the design and the problems I debugged along the way.

[Repository](https://github.com/manarreid/neolink-multisite-enterprise-network)

## Two-branch secure network

A smaller network for a Cairo and an Alexandria branch, with VLAN segmentation, inter-VLAN routing (router-on-a-stick), OSPF, centralized DHCP with relay, DNS, and ACLs that stop staff networks from reaching the security team's networks. I hardened the switches with port security and native VLAN changes, and secured management with SSH.

[Repository](https://github.com/manarreid/enterprise-multi-site-network)

## Operating systems: heap management

A team operating systems project. My part was memory management: the kernel heap and the user heap, including `kmalloc`, `krealloc`, `malloc`, `free`, and the buddy-space functions for creating and deleting memory spaces.

[Repository](https://github.com/manarreid/4babek)

## Contributions: Embedded Notes

I contributed to Abdrahman Ezzat's open-source Embedded Notes repository. I wrote the Modern C++ notes (RAII, smart pointers, resource management) and added examples and corrections to several of the C notes, including pointers, memory management, structs and the preprocessor. The rest of the repository is his work.

[Original Repository](https://github.com/Abdrrrahman/Embedded-Notes/tree/main/C-Embedded_C)

## Quran recitation identifier

A team digital signal processing project that identifies a Quran recitation from a short audio clip, in the same spirit as Shazam. Built with custom DSP (a Hamming window, a radix-2 FFT, STFT), constellation peak-pairing for fingerprinting, and an in-memory FNV-1a hash index backed by SQLite, with both a GUI and a CLI, and packaged installers for Windows and Linux.My part was recognition: matching a query's fingerprints against the database, timestamp alignment, and identifying the match. I also worked on the GUI with a teammate

[Repository](https://github.com/manarreid/shazam)

## Malware Analysis Lab

An isolated environment for learning malware analysis and reverse engineering (FLARE-VM + REMnux on VirtualBox), together with my lab write-ups: what I analyzed, how I did it, and what I got wrong. A work in progress, updated as I go through Practical Malware Analysis and other labs.
Stack: VirtualBox, FLARE-VM, REMnux, INetSim, Ghidra, capa, YARA

Status: **In progress**

[Repository](https://github.com/manarreid/malware-analysis-lab)
