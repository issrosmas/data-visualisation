# Medical Charges Dashboard Implementation Plan

This plan outlines the design and development of a modern, interactive dashboard to visualize the `medical-charges.csv` dataset. The dashboard will provide insights into personal medical costs based on age, BMI, smoking status, and region.

## Data Overview

The dataset contains the following features:
- **Age**: Age of primary beneficiary.
- **Sex**: Insurance contractor gender (female, male).
- **BMI**: Body mass index, providing an understanding of body weight relative to height.
- **Children**: Number of children covered by insurance / Number of dependents.
- **Smoker**: Smoking status (yes, no).
- **Region**: The beneficiary's residential area in the US (northeast, southeast, southwest, northwest).
- **Charges**: Individual medical costs billed by health insurance.

## Dashboard Design

### 1. Key Performance Indicators (KPIs)
A row of cards at the top showing summary statistics:
- **Total Beneficiaries**: Total count of records.
- **Avg. Medical Charge**: The mean value of the `charges` column.
- **Avg. BMI**: The mean value of the `bmi` column.
- **Smoking Rate**: Percentage of participants who smoke.

### 2. Core Visualizations (D3.js)
- **Charges Distribution (Histogram)**: A chart to show the spread of medical costs across the population.
    - *Interaction*: Hover to see exact counts per bin.
- **Impact of Smoking on Charges (Grouped Bar Chart)**: Comparing average charges for smokers vs. non-smokers across different age groups.
- **BMI vs. Charges (Scatter Plot)**: To visualize the correlation between BMI and cost.
    - *Interaction*: Color-code points by region or smoking status. Lasso selection to filter other charts?
- **Regional Spending (Bar Chart/Donut Chart)**: Showcasing which regions have the highest average medical costs.
- **Age-Cost Relationship (Line Chart/Area Chart)**: Showing the trend of average charges as age increases.

### 3. Interactive Features
- **Global Filters Sidebar**:
    - Range sliders for Age and BMI.
    - Checkboxes for Region and Smoking Status.
    - Radio buttons for Sex.
- **Cross-Filtering**: Clicking on a segment in one chart (e.g., a region bar) will filter all other charts to show data for that segment.

### 4. Animations & FX (Anime.js)
- **Initial Load**: Dashboard cards and chart containers will fade and slide in gracefully.
- **Dynamic Updates**: When filters are changed, chart elements (bars, line points, scatter dots) will transition smoothly to their new values using Anime.js timelines.
- **Micro-interactions**: Subtle scale-up effects on hover for chart elements and KPI cards.
- **Loading State**: A premium skeleton loader or a custom SVG animation while data is being processed/filtered.

## Tech Stack
- **Frontend**: HTML5, CSS3 (Vanilla + Custom Properties), JavaScript (ES6+).
- **Data Visualization**: [D3.js](https://d3js.org/) for SVG-based charts.
- **Animation**: [Anime.js](https://animejs.com/) for UI orchestration and complex transitions.
- **Assets**: Google Fonts (Inter/Outfit), HeroIcons for iconography.

## Design Aesthetic
- **Theme**: Dark mode by default with a "Glassmorphism" effect (blurred backgrounds, subtle borders).
- **Color Palette**: 
    - Secondary/Accents: Vibrant Teal (#2DD4BF) and Electric Purple (#A855F7).
    - Status: Emerald (#10B981) for low costs, Amber (#F59E0B) for medium, Rose (#F43F5E) for high.
- **Typography**: Clean, sans-serif fonts with clear hierarchy.

## Implementation Steps
1. **Setup Project Structure**: Create `index.html`, `style.css`, and `app.js`.
2. **Data Parsing**: Use D3's `d3.csv()` to load and clean the `medical-charges.csv` file.
3. **KPI Logic**: Calculate basic statistics and update the UI.
4. **Base Charts**: Implement the D3 charts with placeholder (loaded) data.
5. **Animation Layer**: Integrate Anime.js for entry animations and update transitions.
6. **Filtering Engine**: Link UI controls to data processing and trigger chart refreshes.
7. **Refinement**: Polish CSS, ensure responsiveness, and add accessibility labels.
