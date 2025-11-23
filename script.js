document.addEventListener('DOMContentLoaded', function() {
    // Animated counters
    // projects, languages, datasets
    animateValue("projects-count", 0, 6, 1500);
    animateValue("languages-count", 0, 6, 1500);
    animateValue("datasets-count", 0, 25, 1500);

    // Animate skill bars
    const skills = document.querySelectorAll('.skill');
    skills.forEach(skill => {
        const level = skill.getAttribute('data-level');
        skill.style.setProperty('--skill-level', `${level}%`);
        setTimeout(() => {
            skill.classList.add('show');
        }, 100);
    });

    // Header visualization
    createHeaderVisualization();

    // Data visualization section
    setupDataVisualization();

    // Smooth scrolling for navigation
    document.querySelectorAll('nav a').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Intersection Observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, {
        threshold: 0.1
    });

    document.querySelectorAll('.card, .project-card, .timeline-item').forEach(el => {
        observer.observe(el);
    });
});

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function createHeaderVisualization() {
    const headerViz = document.getElementById('header-viz');
    const width = headerViz.clientWidth;
    const height = headerViz.clientHeight;
    
    // Create SVG
    const svg = d3.select(headerViz)
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    
    // Create random data points
    const data = Array.from({length: 50}, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 5 + 2,
        color: d3.interpolateCool(Math.random())
    }));
    
    // Add circles
    svg.selectAll("circle")
        .data(data)
        .enter()
        .append("circle")
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr("r", d => d.r)
        .attr("fill", d => d.color)
        .attr("opacity", 0.7);
    
    // Add some connecting lines between close points
    const links = [];
    for (let i = 0; i < data.length; i++) {
        for (let j = i + 1; j < data.length; j++) {
            const dx = data[i].x - data[j].x;
            const dy = data[i].y - data[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 100) {
                links.push({
                    source: data[i],
                    target: data[j],
                    distance: distance
                });
            }
        }
    }
    
    svg.selectAll("line")
        .data(links)
        .enter()
        .append("line")
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y)
        .attr("stroke", "rgba(255, 255, 255, 0.3)")
        .attr("stroke-width", d => 1.5 - d.distance / 100);
}

function setupDataVisualization() {
    const vizContainer = document.getElementById('data-viz');
    const width = vizContainer.clientWidth;
    const height = vizContainer.clientHeight;
    const margin = {top: 30, right: 30, bottom: 50, left: 60};
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    
    // Create SVG
    const svg = d3.select(vizContainer)
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // Scales
    const xScale = d3.scaleLinear()
        .range([0, innerWidth]);
    
    const yScale = d3.scaleLinear()
        .range([innerHeight, 0]);
    
    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);
    
    const xAxisGroup = g.append("g")
        .attr("class", "x-axis")
        .attr("transform", `translate(0,${innerHeight})`);
    
    const yAxisGroup = g.append("g")
        .attr("class", "y-axis");
    
    // Chart title
    g.append("text")
        .attr("class", "chart-title")
        .attr("x", innerWidth / 2)
        .attr("y", -10)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .text("Interactive Data Visualization");
    
    // X axis label
    g.append("text")
        .attr("class", "axis-label")
        .attr("x", innerWidth / 2)
        .attr("y", innerHeight + 40)
        .attr("text-anchor", "middle")
        .text("X Axis");
    
    // Y axis label
    g.append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("x", -innerHeight / 2)
        .attr("y", -40)
        .attr("text-anchor", "middle")
        .text("Y Axis");
    
    // Generate initial data
    let currentData = generateData("random", 30);
    let currentChartType = "scatter";
    
    // Draw initial chart
    updateChart();
    
    // Button event listeners
    document.getElementById("scatter-btn").addEventListener("click", function() {
        currentChartType = "scatter";
        updateChart();
    });
    
    document.getElementById("bar-btn").addEventListener("click", function() {
        currentChartType = "bar";
        updateChart();
    });
    
    document.getElementById("line-btn").addEventListener("click", function() {
        currentChartType = "line";
        updateChart();
    });
    
    document.getElementById("dataset-select").addEventListener("change", function() {
        currentData = generateData(this.value, 30);
        updateChart();
    });
    
    function updateChart() {
        // Update scales
        xScale.domain([0, d3.max(currentData, d => d.x) * 1.1]);
        yScale.domain([0, d3.max(currentData, d => d.y) * 1.1]);
        
        // Update axes
        xAxisGroup.transition().duration(500).call(xAxis);
        yAxisGroup.transition().duration(500).call(yAxis);
        
        // Clear previous chart
        g.selectAll(".data-point").remove();
        g.selectAll(".bar").remove();
        g.selectAll(".line").remove();
        
        // Draw new chart
        if (currentChartType === "scatter") {
            drawScatterPlot();
        } else if (currentChartType === "bar") {
            drawBarChart();
        } else if (currentChartType === "line") {
            drawLineChart();
        }
        
        // Update insights
        updateInsights();
    }
    
    function drawScatterPlot() {
        g.selectAll(".data-point")
            .data(currentData)
            .enter()
            .append("circle")
            .attr("class", "data-point")
            .attr("cx", d => xScale(d.x))
            .attr("cy", d => yScale(d.y))
            .attr("r", 6)
            .attr("fill", d3.interpolateCool(Math.random()))
            .attr("opacity", 0.8)
            .on("mouseover", function(event, d) {
                d3.select(this).attr("r", 8);
                showTooltip(d);
            })
            .on("mouseout", function() {
                d3.select(this).attr("r", 6);
                hideTooltip();
            });
    }
    
    function drawBarChart() {
        g.selectAll(".bar")
            .data(currentData)
            .enter()
            .append("rect")
            .attr("class", "bar")
            .attr("x", (d, i) => xScale(i * (d3.max(currentData, d => d.x) / currentData.length)))
            .attr("y", d => yScale(d.y))
            .attr("width", innerWidth / currentData.length - 2)
            .attr("height", d => innerHeight - yScale(d.y))
            .attr("fill", d3.interpolateCool(Math.random()))
            .attr("opacity", 0.8)
            .on("mouseover", function(event, d) {
                d3.select(this).attr("opacity", 1);
                showTooltip(d);
            })
            .on("mouseout", function() {
                d3.select(this).attr("opacity", 0.8);
                hideTooltip();
            });
    }
    
    function drawLineChart() {
        const line = d3.line()
            .x(d => xScale(d.x))
            .y(d => yScale(d.y))
            .curve(d3.curveMonotoneX);
        
        g.append("path")
            .datum(currentData)
            .attr("class", "line")
            .attr("fill", "none")
            .attr("stroke", d3.interpolateCool(Math.random()))
            .attr("stroke-width", 3)
            .attr("d", line);
        
        g.selectAll(".data-point")
            .data(currentData)
            .enter()
            .append("circle")
            .attr("class", "data-point")
            .attr("cx", d => xScale(d.x))
            .attr("cy", d => yScale(d.y))
            .attr("r", 4)
            .attr("fill", "white")
            .attr("stroke", d3.interpolateCool(Math.random()))
            .attr("stroke-width", 2)
            .on("mouseover", function(event, d) {
                d3.select(this).attr("r", 6);
                showTooltip(d);
            })
            .on("mouseout", function() {
                d3.select(this).attr("r", 4);
                hideTooltip();
            });
    }
    
    function showTooltip(d) {
        const tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("position", "absolute")
            .style("background", "white")
            .style("padding", "5px 10px")
            .style("border", "1px solid #ddd")
            .style("border-radius", "4px")
            .style("pointer-events", "none")
            .style("z-index", "1000")
            .html(`<strong>Data Point</strong><br>X: ${d.x.toFixed(2)}<br>Y: ${d.y.toFixed(2)}`);
        
        d3.select("body").on("mousemove", function(event) {
            tooltip.style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        });
    }
    
    function hideTooltip() {
        d3.select(".tooltip").remove();
        d3.select("body").on("mousemove", null);
    }
    
    function generateData(type, count) {
        const data = [];
        
        for (let i = 0; i < count; i++) {
            let x, y;
            
            switch (type) {
                case "linear":
                    x = i;
                    y = 2 * x + 5 + (Math.random() * 10 - 5);
                    break;
                case "quadratic":
                    x = i;
                    y = 0.1 * x * x + (Math.random() * 10 - 5);
                    break;
                default: // random
                    x = Math.random() * 50;
                    y = Math.random() * 50;
            }
            
            data.push({ x, y });
        }
        
        return data;
    }
    
    function updateInsights() {
        const insightsContainer = document.getElementById('insights-container');
        insightsContainer.innerHTML = '';
        
        // Calculate basic statistics
        const xValues = currentData.map(d => d.x);
        const yValues = currentData.map(d => d.y);
        
        const meanX = d3.mean(xValues);
        const meanY = d3.mean(yValues);
        const stdDevX = standardDeviation(xValues);
        const stdDevY = standardDeviation(yValues);
        const correlation = pearsonCorrelation(xValues, yValues);
        
        // Create insight cards
        const insights = [
            {
                title: "Mean Values",
                content: `X: ${meanX.toFixed(2)}<br>Y: ${meanY.toFixed(2)}`
            },
            {
                title: "Standard Deviation",
                content: `X: ${stdDevX.toFixed(2)}<br>Y: ${stdDevY.toFixed(2)}`
            },
            {
                title: "Correlation",
                content: correlation === null ? "N/A" : correlation.toFixed(2)
            },
            {
                title: "Data Points",
                content: currentData.length
            }
        ];
        
        insights.forEach(insight => {
            const card = document.createElement('div');
            card.className = 'insight-card';
            card.innerHTML = `<h4>${insight.title}</h4><p>${insight.content}</p>`;
            insightsContainer.appendChild(card);
        });
    }
    
    function standardDeviation(values) {
        const avg = d3.mean(values);
        const squareDiffs = values.map(value => Math.pow(value - avg, 2));
        const avgSquareDiff = d3.mean(squareDiffs);
        return Math.sqrt(avgSquareDiff);
    }
    
    function pearsonCorrelation(x, y) {
        if (x.length !== y.length || x.length === 0) return null;
        
        const n = x.length;
        const sumX = d3.sum(x);
        const sumY = d3.sum(y);
        const sumXY = d3.sum(x.map((d, i) => d * y[i]));
        const sumX2 = d3.sum(x.map(d => d * d));
        const sumY2 = d3.sum(y.map(d => d * d));
        
        const numerator = sumXY - (sumX * sumY / n);
        const denominator = Math.sqrt((sumX2 - sumX * sumX / n) * (sumY2 - sumY * sumY / n));
        
        return denominator === 0 ? 0 : numerator / denominator;
    }
}