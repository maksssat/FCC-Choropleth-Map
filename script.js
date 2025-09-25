import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import * as topojsonClient from 'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm';
import * as topojsonSimplify from 'https://cdn.jsdelivr.net/npm/topojson-simplify@3.0.3/+esm';


// const topoJSON = await d3.json("https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json");
const JSON = await d3.json("https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json");
const topoJSON = topojsonSimplify.presimplify(JSON);

const data = await d3.json("https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json");

const counties = topojsonClient.feature(topoJSON, topoJSON.objects.counties);
// const states = topojsonClient.feature(topoJSON, topoJSON.objects.states);

const width = 960;
const height = 600;

const index = d3.index(data, d => d.fips);

const bachelorsOrHigherArr = data.map(obj => obj.bachelorsOrHigher);

const color = d3.scaleQuantile(bachelorsOrHigherArr, d3.schemeYlGn[8]);

//svg
const svg = d3.create('svg')
    .attr('width', width)
    .attr('height', height)
    .attr("viewBox", [0, 0, width, height])
    .attr("style", "max-width: 100%; height: auto;");

//map
const path = d3.geoPath();

svg.append("g")
    .selectAll()
    .data(counties.features)
    .join("path")
    .attr("d", path)
    .attr("class", "county")
    .attr("stroke", "#c4c4c4ff")
    .attr("stroke-width", 0.5)
    .attr("fill", d => color(index.get(d.id).bachelorsOrHigher))
    .attr("data-fips", d => d.id)
    .attr("data-education", d => index.get(d.id).bachelorsOrHigher)
    .on('mouseover', function (e, d) {
        const county = index.get(d.id);

        const [x, y] = d3.pointer(e, document.body);

        const tooltip = d3.create('div')
            .attr('id', 'tooltip')
            .attr('data-education', this.dataset.education)
            .attr('pointer-events', 'none')
            .style('padding', '8px')
            .style('width', 'fit-content')
            .style('height', 'fit-content')
            .style('color', 'white')
            .style('background', `rgba(0, 0, 0, 0.7)`)
            .style('border-radius', `20px`)
            .style('position', 'absolute')
            .style('top', `${y - 10}px`)
            .style('left', `${x + 5}px`)
            .style('display', `grid`)
            .style('place-items', `center`)
            .style('text-align', `center`)
            .html(`${county.area_name}, ${county.state} : ${county.bachelorsOrHigher}%`);

        d3.select('#container')
            .append(() => tooltip.node());

    })
    .on('mouseleave', () => {
        d3.select('#tooltip').remove();
    });

svg.append("path")
    .datum(topojsonClient.mesh(topoJSON, topoJSON.objects.states, (a, b) => a !== b))
    .attr("fill", "none")
    .attr("stroke", "white")
    .attr("stroke-linejoin", "round")
    .attr("d", path);

//legend
const legendScale = d3.scalePoint()
    .domain([d3.min(bachelorsOrHigherArr), ...color.quantiles(), d3.max(bachelorsOrHigherArr)])
    .range([600, 900])
    .round(true);

const legendAxis = d3.axisBottom(legendScale)
    .tickFormat(d => d + "%")
    .tickSize(15);

const legend = svg.append('g')
    .attr('id', 'legend')
    .call(legendAxis);

legend.select('.domain').remove();

legend.selectAll()
    .data(d3.schemeYlGn[8])
    .join('rect')
    .attr('width', legendScale.step() - 1)
    .attr('height', 10)
    .attr('x', d => legendScale(color.invertExtent(d)[0]) + 1)
    .attr('y', 0)
    .attr('fill', d => d);

const container = document.getElementById('container');
container.append(svg.node());