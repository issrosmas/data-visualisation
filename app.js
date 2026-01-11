/**
 * Medical Charges Dashboard
 * Main Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Dashboard state
    let rawData = [];
    let filteredData = [];

    // Chart dimensions & margins
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const getChartSize = (elementId) => {
        const container = document.getElementById(elementId).querySelector('.chart-wrapper');
        return {
            width: container.clientWidth - margin.left - margin.right,
            height: 300 - margin.top - margin.bottom
        };
    };

    // Tooltip
    const tooltip = d3.select('body').append('div')
        .attr('class', 'tooltip')
        .style('opacity', 0);

    // Initialize the dashboard
    async function init() {
        try {
            // Load data
            rawData = await d3.csv('medical-charges.csv', d => ({
                age: +d.age,
                sex: d.sex,
                bmi: +d.bmi,
                children: +d.children,
                smoker: d.smoker,
                region: d.region,
                charges: +d.charges
            }));

            filteredData = [...rawData];

            // Initial render
            updateDashboard();
            setupFilters();
            runEntryAnimations();

        } catch (error) {
            console.error('Error loading or processing data:', error);
        }
    }

    /**
     * Update all dashboard components
     */
    function updateDashboard() {
        updateKPIs(filteredData);
        renderHistogram(filteredData);
        renderSmokingImpact(filteredData);
        renderScatterBMI(filteredData);
        renderRegionalBar(filteredData);
        renderAgeTrend(filteredData);
    }

    /**
     * Update KPI Cards
     */
    function updateKPIs(data) {
        const totalBeneficiaries = data.length;
        const avgCharge = data.length ? d3.mean(data, d => d.charges) : 0;
        const avgBMI = data.length ? d3.mean(data, d => d.bmi) : 0;
        const smokingRate = data.length ? (data.filter(d => d.smoker === 'yes').length / data.length) * 100 : 0;

        animateValue('total-beneficiaries', 0, totalBeneficiaries, 800, '');
        animateValue('avg-charge', 0, avgCharge, 800, '$', true);
        animateValue('avg-bmi', 0, avgBMI, 800, '', false, 1);
        animateValue('smoking-rate', 0, smokingRate, 800, '', false, 1, '%');
    }

    /**
     * Setup filter listeners
     */
    function setupFilters() {
        const filters = {
            ageMin: document.getElementById('age-min'),
            ageMax: document.getElementById('age-max'),
            bmiMin: document.getElementById('bmi-min'),
            bmiMax: document.getElementById('bmi-max'),
            smokers: document.querySelectorAll('.filter-smoker'),
            regions: document.querySelectorAll('.filter-region'),
            genders: document.querySelectorAll('input[name="sex"]')
        };

        const handleFilterChange = () => {
            const ageMin = +filters.ageMin.value;
            const ageMax = +filters.ageMax.value;
            const bmiMin = +filters.bmiMin.value;
            const bmiMax = +filters.bmiMax.value;

            // Ensure range constraints
            if (ageMin > ageMax) filters.ageMin.value = ageMax;
            if (bmiMin > bmiMax) filters.bmiMin.value = bmiMax;

            document.getElementById('age-val').innerText = `${filters.ageMin.value} - ${filters.ageMax.value}`;
            document.getElementById('bmi-val').innerText = `${filters.bmiMin.value} - ${filters.bmiMax.value}`;

            const activeSmokers = Array.from(filters.smokers).filter(i => i.checked).map(i => i.value);
            const activeRegions = Array.from(filters.regions).filter(i => i.checked).map(i => i.value);
            const activeGender = Array.from(filters.genders).find(i => i.checked).value;

            filteredData = rawData.filter(d => {
                const ageMatch = d.age >= ageMin && d.age <= ageMax;
                const bmiMatch = d.bmi >= bmiMin && d.bmi <= bmiMax;
                const smokerMatch = activeSmokers.includes(d.smoker);
                const regionMatch = activeRegions.includes(d.region);
                const genderMatch = activeGender === 'all' || d.sex === activeGender;

                return ageMatch && bmiMatch && smokerMatch && regionMatch && genderMatch;
            });

            updateDashboard();
        };

        Object.values(filters).forEach(f => {
            if (f instanceof NodeList) {
                f.forEach(el => el.addEventListener('change', handleFilterChange));
            } else {
                f.addEventListener('input', handleFilterChange);
            }
        });

        document.getElementById('reset-filters').addEventListener('click', () => {
            filters.ageMin.value = 18;
            filters.ageMax.value = 64;
            filters.bmiMin.value = 15;
            filters.bmiMax.value = 55;
            filters.smokers.forEach(i => i.checked = true);
            filters.regions.forEach(i => i.checked = true);
            document.querySelector('input[name="sex"][value="all"]').checked = true;
            handleFilterChange();
        });
    }

    /**
     * Render Charges Distribution (Histogram)
     */
    function renderHistogram(data) {
        const id = 'histogram-charges';
        const { width, height } = getChartSize(id);
        const container = d3.select(`#${id} .chart-wrapper`);
        container.selectAll('*').remove();

        if (!data.length) return;

        const svg = container.append('svg')
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const x = d3.scaleLinear()
            .domain([0, d3.max(rawData, d => d.charges)])
            .range([0, width]);

        const histogram = d3.bin()
            .value(d => d.charges)
            .domain(x.domain())
            .thresholds(x.ticks(30));

        const bins = histogram(data);

        const y = d3.scaleLinear()
            .range([height, 0])
            .domain([0, d3.max(bins, d => d.length)]);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('$.0s')));

        svg.append('g')
            .call(d3.axisLeft(y));

        svg.selectAll('rect')
            .data(bins)
            .enter()
            .append('rect')
            .attr('x', 1)
            .attr('transform', d => `translate(${x(d.x0)},${y(d.length)})`)
            .attr('width', d => Math.max(0, x(d.x1) - x(d.x0) - 1))
            .attr('height', d => height - y(d.length))
            .style('fill', 'var(--teal)')
            .style('opacity', 0.8)
            .on('mouseover', (event, d) => {
                tooltip.transition().duration(200).style('opacity', .9);
                tooltip.html(`Range: $${d.x0.toFixed(0)} - $${d.x1.toFixed(0)}<br>Count: ${d.length}`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', () => tooltip.transition().duration(500).style('opacity', 0));
    }

    /**
     * Render Smoking Impact (Grouped Bar Chart)
     */
    function renderSmokingImpact(data) {
        const id = 'bar-smoking';
        const { width, height } = getChartSize(id);
        const container = d3.select(`#${id} .chart-wrapper`);
        container.selectAll('*').remove();

        if (!data.length) return;

        // Group by age group (18-30, 31-45, 46-64)
        const ageGroups = ['18-30', '31-45', '46-64'];
        const getAgeGroup = age => age <= 30 ? '18-30' : (age <= 45 ? '31-45' : '46-64');

        const groupedData = ageGroups.map(group => {
            const groupRecords = data.filter(d => getAgeGroup(d.age) === group);
            return {
                group,
                smoker: d3.mean(groupRecords.filter(d => d.smoker === 'yes'), d => d.charges) || 0,
                nonSmoker: d3.mean(groupRecords.filter(d => d.smoker === 'no'), d => d.charges) || 0
            };
        });

        const svg = container.append('svg')
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const x0 = d3.scaleBand().domain(ageGroups).rangeRound([0, width]).paddingInner(0.1);
        const x1 = d3.scaleBand().domain(['smoker', 'nonSmoker']).rangeRound([0, x0.bandwidth()]).padding(0.05);
        const y = d3.scaleLinear().domain([0, d3.max(groupedData, d => Math.max(d.smoker, d.nonSmoker))]).nice().rangeRound([height, 0]);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(d3.axisBottom(x0));

        svg.append('g')
            .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('$.0s')));

        const group = svg.selectAll('.age-group')
            .data(groupedData)
            .enter().append('g')
            .attr('class', 'age-group')
            .attr('transform', d => `translate(${x0(d.group)},0)`);

        group.selectAll('rect')
            .data(d => [{ key: 'smoker', value: d.smoker }, { key: 'nonSmoker', value: d.nonSmoker }])
            .enter().append('rect')
            .attr('x', d => x1(d.key))
            .attr('y', d => y(d.value))
            .attr('width', x1.bandwidth())
            .attr('height', d => height - y(d.value))
            .attr('fill', d => d.key === 'smoker' ? 'var(--rose)' : 'var(--emerald)')
            .on('mouseover', (event, d) => {
                tooltip.transition().duration(200).style('opacity', .9);
                tooltip.html(`${d.key === 'smoker' ? 'Smoker' : 'Non-Smoker'}: $${d.value.toLocaleString()}`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', () => tooltip.transition().duration(500).style('opacity', 0));
    }

    /**
     * Render BMI vs Charges (Scatter Plot)
     */
    function renderScatterBMI(data) {
        const id = 'scatter-bmi';
        const { width, height } = getChartSize(id);
        const container = d3.select(`#${id} .chart-wrapper`);
        container.selectAll('*').remove();

        if (!data.length) return;

        const svg = container.append('svg')
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const x = d3.scaleLinear().domain([15, 55]).range([0, width]);
        const y = d3.scaleLinear().domain([0, d3.max(rawData, d => d.charges)]).range([height, 0]);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(d3.axisBottom(x));

        svg.append('g')
            .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('$.0s')));

        svg.selectAll('circle')
            .data(data)
            .enter()
            .append('circle')
            .attr('cx', d => x(d.bmi))
            .attr('cy', d => y(d.charges))
            .attr('r', 3)
            .style('fill', d => d.smoker === 'yes' ? 'var(--rose)' : 'var(--teal)')
            .style('opacity', 0.6)
            .on('mouseover', (event, d) => {
                tooltip.transition().duration(200).style('opacity', .9);
                tooltip.html(`Age: ${d.age}<br>BMI: ${d.bmi.toFixed(1)}<br>Charge: $${d.charges.toLocaleString()}`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', () => tooltip.transition().duration(500).style('opacity', 0));
    }

    /**
     * Render Regional Spending (Bar Chart)
     */
    function renderRegionalBar(data) {
        const id = 'bar-regional';
        const { width, height } = getChartSize(id);
        const container = d3.select(`#${id} .chart-wrapper`);
        container.selectAll('*').remove();

        if (!data.length) return;

        const regions = Array.from(new Set(rawData.map(d => d.region)));
        const regionAvg = regions.map(region => ({
            region,
            avg: d3.mean(data.filter(d => d.region === region), d => d.charges) || 0
        }));

        const svg = container.append('svg')
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left + 20},${margin.top})`);

        const x = d3.scaleLinear().domain([0, d3.max(regionAvg, d => d.avg)]).range([0, width - 20]);
        const y = d3.scaleBand().domain(regions).range([0, height]).padding(0.2);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('$.0s')));

        svg.append('g')
            .call(d3.axisLeft(y));

        svg.selectAll('rect')
            .data(regionAvg)
            .enter()
            .append('rect')
            .attr('x', 0)
            .attr('y', d => y(d.region))
            .attr('width', d => x(d.avg))
            .attr('height', y.bandwidth())
            .style('fill', 'var(--purple)')
            .style('opacity', 0.8)
            .on('mouseover', (event, d) => {
                tooltip.transition().duration(200).style('opacity', .9);
                tooltip.html(`${d.region.toUpperCase()}: $${d.avg.toLocaleString()}`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', () => tooltip.transition().duration(500).style('opacity', 0));
    }

    /**
     * Render Age Trend (Area Chart)
     */
    function renderAgeTrend(data) {
        const id = 'line-age';
        const size = getChartSize(id);
        const width = size.width;
        const height = size.height;
        const container = d3.select(`#${id} .chart-wrapper`);
        container.selectAll('*').remove();

        if (!data.length) return;

        const ageAvg = d3.groups(data, d => d.age)
            .map(([age, group]) => ({ age, avg: d3.mean(group, d => d.charges) }))
            .sort((a, b) => a.age - b.age);

        const svg = container.append('svg')
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const x = d3.scaleLinear().domain([18, 64]).range([0, width]);
        const y = d3.scaleLinear().domain([0, d3.max(ageAvg, d => d.avg)]).nice().range([height, 0]);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(d3.axisBottom(x));

        svg.append('g')
            .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('$.0s')));

        const area = d3.area()
            .x(d => x(d.age))
            .y0(height)
            .y1(d => y(d.avg))
            .curve(d3.curveMonotoneX);

        svg.append('path')
            .datum(ageAvg)
            .attr('fill', 'var(--teal)')
            .attr('fill-opacity', 0.2)
            .attr('d', area);

        const line = d3.line()
            .x(d => x(d.age))
            .y(d => y(d.avg))
            .curve(d3.curveMonotoneX);

        svg.append('path')
            .datum(ageAvg)
            .attr('fill', 'none')
            .attr('stroke', 'var(--teal)')
            .attr('stroke-width', 3)
            .attr('d', line);

        svg.selectAll('.dot')
            .data(ageAvg)
            .enter()
            .append('circle')
            .attr('class', 'dot')
            .attr('cx', d => x(d.age))
            .attr('cy', d => y(d.avg))
            .attr('r', 4)
            .style('fill', 'var(--bg-dark)')
            .style('stroke', 'var(--teal)')
            .style('stroke-width', 2)
            .style('opacity', 0)
            .on('mouseover', (event, d) => {
                d3.select(event.currentTarget).style('opacity', 1);
                tooltip.transition().duration(200).style('opacity', .9);
                tooltip.html(`Age: ${d.age}<br>Avg. Charge: $${d.avg.toLocaleString()}`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', (event) => {
                d3.select(event.currentTarget).style('opacity', 0);
                tooltip.transition().duration(500).style('opacity', 0);
            });
    }

    /**
     * Smoothly animate a value update
     */
    function animateValue(id, start, end, duration, prefix = '', isCurrency = false, decimals = 0, suffix = '') {
        const obj = document.getElementById(id);
        if (!obj) return;

        let startTime = null;
        const startVal = parseFloat(obj.innerText.replace(/[^0-9.-]+/g, "")) || start;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const value = progress * (end - startVal) + startVal;

            let displayValue = value.toFixed(decimals);
            if (isCurrency) {
                displayValue = new Intl.NumberFormat('en-US', {
                    style: 'decimal',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                }).format(value);
            }

            obj.innerText = `${prefix}${displayValue}${suffix}`;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        }
        window.requestAnimationFrame(step);
    }

    /**
     * Orchestrate entry animations with Anime.js
     */
    function runEntryAnimations() {
        const timeline = anime.timeline({
            easing: 'easeOutExpo',
            duration: 1000
        });

        timeline
            .add({
                targets: '.sidebar',
                translateX: [-280, 0],
                opacity: [0, 1]
            })
            .add({
                targets: '.kpi-card',
                translateY: [20, 0],
                opacity: [0, 1],
                delay: anime.stagger(100)
            }, '-=600')
            .add({
                targets: '.chart-container',
                scale: [0.98, 1],
                opacity: [0, 1],
                delay: anime.stagger(150)
            }, '-=800');
    }

    // Start everything
    init();

    // Handle window resize
    window.addEventListener('resize', debounce(() => {
        updateDashboard();
    }, 250));

    function debounce(func, wait) {
        let timeout;
        return function () {
            const context = this, args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(context, args), wait);
        };
    }
});
