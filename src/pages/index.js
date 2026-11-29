/********************************************************************************
* Copyright (c) 2025 BMW Group AG
* Copyright (c) 2025 Mercedes Benz AG  
* Copyright (c) 2025 Contributors to the Eclipse Foundation
* 
* See the NOTICE file(s) distributed with this work for additional
* information regarding copyright ownership.
* 
* This program and the accompanying materials are made available under the
* terms of the Apache License, Version 2.0 which is available at
* https://www.apache.org/licenses/LICENSE-2.0.
* 
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
* WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
* License for the specific language governing permissions and limitations
* under the License.
* 
* SPDX-License-Identifier: Apache-2.0
 ********************************************************************************/

import React from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Layout from "@theme/Layout";
import Link from '@docusaurus/Link';

import HomePageHeader from "@site/src/components/HomePageHeader/index";
import AboutUsCard from "@site/src/components/AboutUsCard";
import AcceleratorTeaser from "@site/src/components/AcceleratorTeaser";
import RoleBasedEnrtyComponent from "@site/src/components/RoleBasedEnrtyComponent";
import { carouselRoleBased } from "@site/utils/carouselRoleBased";
import KitsTitle from "@site/src/components/2.0/KitsTitle";
import KitStatistics from "@site/src/components/2.0/KitStatistics";
import KitsArchitecture from "@site/src/components/2.0/KitsArchitecture";
import KitsGallery from "@site/src/components/2.0/KitsGallery";
import DataspaceComponent from "@site/src/components/2.0/DataspaceComponent";
import KitsFooter from "@site/src/components/2.0/KitsFooter";
import { kitsData, getAllKits, industries } from "@site/data/kitsData";
import ContributionSection from "@site/src/components/2.0/ContributionSection";
import GetStartedSection from "@site/src/components/2.0/GetStartedSection";
import UpcomingEvents from "@site/src/components/UpcomingEvents";
import CommunitySneakPeek from "@site/src/components/CommunitySneakPeek";
import SectionDivider from "@site/src/components/SectionDivider";
import ProductSelection from "@site/src/components/ProductSelection";
import CommunityMap from "@site/src/components/CommunityMap";
import OrganizationCarousel from "@site/src/components/OrganizationCarousel";
import AiSpotlight from "@site/src/components/AiSpotlight";
import CategoryIcon from '@mui/icons-material/Category';
import ExtensionIcon from '@mui/icons-material/Extension';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  const aboutInput = {
    highlightText: "Welcome to the community",
    title: "The magic behind Eclipse Tractus-X",
    descriptionHighlight: "Eclipse Tractus-X™",
    description: " We are a collaborative, open-source project driving the digital transformation of various industries. We enable secure, self-sovereign and efficient data exchange, powered by seamless collaboration across the supply chain and built on trusted open standards.",
    buttonText: "About Us",
    link: "/AboutUs"
  }
  const allKits = getAllKits();
  return (
    <Layout
      title={`Hello from ${siteConfig.title}`}
      description="Description will go into a meta tag in <head />"
    >
      <HomePageHeader />
      <main>
        <AboutUsCard {...aboutInput} />
        <OrganizationCarousel title="Our Community Partners" subtitle="Leading organizations that support and contribute to our open source project" />
        <AcceleratorTeaser />
        <CommunitySneakPeek />
        <UpcomingEvents />
        <CommunityMap />
        <SectionDivider title="Our Products" icon={CategoryIcon} />
        <ProductSelection />
        <SectionDivider title="AI" icon={AutoAwesomeIcon} disableAnimation />
        <AiSpotlight />
        <SectionDivider title="KITs" icon={ExtensionIcon} color="#f5576c" disableAnimation />
        <KitsTitle />
        <KitsArchitecture industries={industries}/>
        <KitStatistics kitsData={allKits} />
        <KitsGallery
          title={"Our Gallery"}
          description={"Unlock the full power of the KITs. Browse all the available specifications, blueprints, and reference implementations."}
          dataspaceFoundation={kitsData.dataspaceFoundation}
          industryCoreFoundation={kitsData.industryCoreFoundation}
          useCases={kitsData.useCases}
        />
        <section id="dataspaces">
          <DataspaceComponent />
        </section>
        <KitsFooter title={`Want to join our KIT Community?`} simple={true} disclaimer={`* All dataspace logos and trademarks are property of their affiliated companies and organizations.`} />
        <ContributionSection title={`More Ways to Contribute`} />
        <GetStartedSection />
      </main>
    </Layout>
  );
}
