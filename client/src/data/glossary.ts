export interface GlossaryTerm {
  id: string;
  termEn: string;
  termZh: string;
  category: 'basic' | 'technical' | 'financial' | 'trading';
  definitionEn: string;
  definitionZh: string;
  exampleEn: string;
  exampleZh: string;
  relatedTerms: string[];
}

export const glossaryTerms: GlossaryTerm[] = [
  // ========== BASIC (8 terms) ==========
  {
    id: 'stock',
    termEn: 'Stock',
    termZh: '股票',
    category: 'basic',
    definitionEn:
      'A stock represents a share of ownership in a publicly traded company. When you buy a stock, you become a partial owner (shareholder) of that company and may receive dividends or benefit from increases in the stock price.',
    definitionZh:
      '股票代表上市公司的一份所有权。当你购买一只股票时，你就成为了该公司的部分所有者（股东），并可能获得股息分红或从股价上涨中获利。',
    exampleEn:
      'If Apple has 15 billion shares outstanding and you own 100 shares, you own a tiny fraction of Apple. If the stock price rises from $150 to $170, your 100 shares gain $2,000 in value.',
    exampleZh:
      '假设苹果公司有150亿股流通股，你持有100股，你就拥有苹果公司极小的一部分。如果股价从150美元涨到170美元，你的100股就增值了2000美元。',
    relatedTerms: ['ipo', 'market-cap', 'blue-chip', 'dividend-yield'],
  },
  {
    id: 'bull-market',
    termEn: 'Bull Market',
    termZh: '牛市',
    category: 'basic',
    definitionEn:
      'A bull market is a prolonged period during which stock prices are rising or are expected to rise, typically defined as a 20% or greater increase from recent lows. Bull markets are characterized by investor optimism, economic growth, and strong employment.',
    definitionZh:
      '牛市是指股价持续上涨或预期将会上涨的一段较长时期，通常定义为从近期低点上涨20%或以上。牛市的特征包括投资者信心高涨、经济增长强劲以及就业状况良好。',
    exampleEn:
      'The bull market from March 2009 to February 2020 lasted nearly 11 years, during which the S&P 500 rose over 400%. It was the longest bull market in U.S. history.',
    exampleZh:
      '从2009年3月到2020年2月的牛市持续了近11年，期间标普500指数上涨超过400%，是美国历史上持续时间最长的牛市。',
    relatedTerms: ['bear-market', 'index', 'stock'],
  },
  {
    id: 'bear-market',
    termEn: 'Bear Market',
    termZh: '熊市',
    category: 'basic',
    definitionEn:
      'A bear market is a prolonged period during which stock prices decline by 20% or more from recent highs. Bear markets are often associated with economic recessions, rising unemployment, and widespread pessimism among investors.',
    definitionZh:
      '熊市是指股价从近期高点下跌20%或以上的一段较长时期。熊市通常伴随经济衰退、失业率上升以及投资者普遍悲观的情绪。',
    exampleEn:
      'During the 2008 financial crisis, the S&P 500 fell about 57% from its October 2007 peak to its March 2009 trough. This was one of the most severe bear markets since the Great Depression.',
    exampleZh:
      '在2008年金融危机期间，标普500指数从2007年10月的高点到2009年3月的低点下跌了约57%。这是大萧条以来最严重的熊市之一。',
    relatedTerms: ['bull-market', 'index', 'stop-loss'],
  },
  {
    id: 'ipo',
    termEn: 'IPO (Initial Public Offering)',
    termZh: '首次公开募股',
    category: 'basic',
    definitionEn:
      'An IPO is the process through which a private company offers its shares to the public for the first time. By going public, a company raises capital from public investors, and its shares become tradable on a stock exchange.',
    definitionZh:
      '首次公开募股（IPO）是指私有公司首次向公众发售股票的过程。通过上市，公司从公众投资者那里筹集资金，其股票可以在证券交易所自由买卖。',
    exampleEn:
      'When Facebook (now Meta) went public in May 2012, it was priced at $38 per share, raising $16 billion and valuing the company at over $100 billion — making it one of the largest tech IPOs in history.',
    exampleZh:
      '2012年5月，Facebook（现Meta）上市时定价为每股38美元，筹集了160亿美元，公司估值超过1000亿美元——成为历史上最大的科技公司IPO之一。',
    relatedTerms: ['stock', 'market-cap', 'market-order'],
  },
  {
    id: 'etf',
    termEn: 'ETF (Exchange-Traded Fund)',
    termZh: '交易所交易基金',
    category: 'basic',
    definitionEn:
      'An ETF is an investment fund that trades on a stock exchange like a regular stock. It holds a basket of assets such as stocks, bonds, or commodities, and allows investors to gain diversified exposure without buying each asset individually.',
    definitionZh:
      'ETF是一种在证券交易所上市交易的投资基金，像普通股票一样可以随时买卖。它持有一篮子资产，如股票、债券或大宗商品，让投资者无需逐一购买即可获得分散化的投资敞口。',
    exampleEn:
      'SPY is an ETF that tracks the S&P 500 index. By buying one share of SPY, you effectively invest in all 500 companies in the index, providing instant diversification at a low cost.',
    exampleZh:
      'SPY是一只追踪标普500指数的ETF。购买一股SPY，就相当于投资了该指数中的全部500家公司，以极低的成本实现了即时分散化投资。',
    relatedTerms: ['index', 'stock', 'dividend-yield'],
  },
  {
    id: 'index',
    termEn: 'Index',
    termZh: '指数',
    category: 'basic',
    definitionEn:
      'A stock market index is a statistical measure that tracks the performance of a specific group of stocks representing a segment of the market. Indices serve as benchmarks for evaluating portfolio performance and gauging overall market health.',
    definitionZh:
      '股票市场指数是一种统计指标，追踪代表市场某一板块的一组股票的整体表现。指数是评估投资组合表现和衡量市场整体健康状况的基准。',
    exampleEn:
      'The three major U.S. indices are the Dow Jones Industrial Average (30 large-cap stocks), the S&P 500 (500 large-cap stocks), and the Nasdaq Composite (all Nasdaq-listed stocks, heavily weighted toward technology).',
    exampleZh:
      '美国三大主要指数是道琼斯工业平均指数（30只大盘股）、标普500指数（500只大盘股）和纳斯达克综合指数（所有在纳斯达克上市的股票，以科技股为主）。',
    relatedTerms: ['etf', 'blue-chip', 'market-cap'],
  },
  {
    id: 'blue-chip',
    termEn: 'Blue Chip',
    termZh: '蓝筹股',
    category: 'basic',
    definitionEn:
      'Blue chip stocks are shares of large, well-established, and financially stable companies with a long history of reliable performance. These companies typically have a market capitalization in the tens of billions, pay consistent dividends, and are leaders in their industries.',
    definitionZh:
      '蓝筹股是指规模大、经营稳健、财务状况良好且有长期可靠业绩记录的公司的股票。这些公司通常市值达数百亿美元，持续派发股息，并且是各自行业的龙头企业。',
    exampleEn:
      'Companies like Apple, Microsoft, Johnson & Johnson, and Coca-Cola are considered blue chip stocks. They tend to weather economic downturns better than smaller companies and provide relatively stable returns.',
    exampleZh:
      '苹果、微软、强生和可口可乐等公司被认为是蓝筹股。它们通常比小公司更能经受住经济低迷的考验，并提供相对稳定的回报。',
    relatedTerms: ['stock', 'market-cap', 'dividend-yield', 'index'],
  },
  {
    id: 'market-cap',
    termEn: 'Market Capitalization',
    termZh: '市值',
    category: 'basic',
    definitionEn:
      'Market capitalization (market cap) is the total market value of a company\'s outstanding shares of stock. It is calculated by multiplying the current stock price by the total number of outstanding shares. Companies are often classified as large-cap (>$10B), mid-cap ($2B–$10B), or small-cap (<$2B).',
    definitionZh:
      '市值是一家公司所有流通股的总市场价值，等于当前股价乘以总流通股数。公司通常按市值分类：大盘股（超过100亿美元）、中盘股（20亿至100亿美元）和小盘股（低于20亿美元）。',
    exampleEn:
      'If a company has 1 billion shares outstanding and its stock price is $50, its market cap is $50 billion, making it a large-cap company. Apple became the first company to reach a $3 trillion market cap in 2022.',
    exampleZh:
      '如果一家公司有10亿股流通股，股价为50美元，则其市值为500亿美元，属于大盘股。苹果公司在2022年成为首家市值突破3万亿美元的公司。',
    relatedTerms: ['stock', 'blue-chip', 'pe-ratio'],
  },

  // ========== TECHNICAL (7 terms) ==========
  {
    id: 'macd',
    termEn: 'MACD (Moving Average Convergence Divergence)',
    termZh: 'MACD指标',
    category: 'technical',
    definitionEn:
      'MACD is a trend-following momentum indicator that shows the relationship between two exponential moving averages (EMAs) of a stock\'s price. It consists of the MACD line (12-day EMA minus 26-day EMA), a signal line (9-day EMA of the MACD line), and a histogram showing the difference between the two.',
    definitionZh:
      'MACD是一种趋势跟踪动量指标，显示股价两条指数移动平均线（EMA）之间的关系。它包含MACD线（12日EMA减去26日EMA）、信号线（MACD线的9日EMA）以及显示两者差值的柱状图。',
    exampleEn:
      'A bullish signal occurs when the MACD line crosses above the signal line, suggesting upward momentum. For example, if Tesla\'s MACD line crosses above its signal line while the histogram turns positive, traders may interpret this as a buy signal.',
    exampleZh:
      '当MACD线向上穿越信号线时，产生看涨信号，表明上涨动能增强。例如，当特斯拉的MACD线向上穿越信号线且柱状图变为正值时，交易者可能将其解读为买入信号。',
    relatedTerms: ['moving-average', 'rsi', 'volume'],
  },
  {
    id: 'rsi',
    termEn: 'RSI (Relative Strength Index)',
    termZh: '相对强弱指数',
    category: 'technical',
    definitionEn:
      'RSI is a momentum oscillator that measures the speed and magnitude of recent price changes on a scale of 0 to 100. Traditionally, an RSI above 70 indicates that a stock may be overbought (potentially overvalued), while an RSI below 30 suggests it may be oversold (potentially undervalued).',
    definitionZh:
      'RSI是一种动量振荡指标，衡量近期价格变动的速度和幅度，取值范围为0到100。传统上，RSI超过70表示股票可能处于超买状态（可能被高估），而RSI低于30则表示可能处于超卖状态（可能被低估）。',
    exampleEn:
      'If Amazon\'s RSI reaches 82, it suggests the stock may be overbought after a strong rally and could be due for a pullback. Conversely, an RSI of 25 after a sharp decline might signal a buying opportunity.',
    exampleZh:
      '如果亚马逊的RSI达到82，说明该股在强劲上涨后可能处于超买状态，可能即将回调。相反，在大幅下跌后RSI为25，则可能暗示买入机会。',
    relatedTerms: ['macd', 'bollinger-bands', 'support-resistance'],
  },
  {
    id: 'bollinger-bands',
    termEn: 'Bollinger Bands',
    termZh: '布林带',
    category: 'technical',
    definitionEn:
      'Bollinger Bands are a volatility indicator consisting of three lines: a middle band (typically a 20-day simple moving average), an upper band (middle band plus 2 standard deviations), and a lower band (middle band minus 2 standard deviations). When bands widen, volatility is increasing; when they narrow (a "squeeze"), a significant price move may follow.',
    definitionZh:
      '布林带是一种波动率指标，由三条线组成：中轨（通常为20日简单移动平均线）、上轨（中轨加2个标准差）和下轨（中轨减2个标准差）。当布林带扩张时，表明波动率上升；当布林带收窄（"挤压"）时，可能预示即将出现大幅价格波动。',
    exampleEn:
      'When a stock\'s price touches the upper Bollinger Band, it may be overextended. If Google\'s price breaks below its lower Bollinger Band on high volume, it could signal a potential trend reversal or oversold condition.',
    exampleZh:
      '当股价触及布林带上轨时，可能意味着涨幅过大。如果谷歌的股价在放量情况下跌破布林带下轨，可能暗示潜在的趋势反转或超卖状态。',
    relatedTerms: ['moving-average', 'rsi', 'volume'],
  },
  {
    id: 'moving-average',
    termEn: 'Moving Average',
    termZh: '移动平均线',
    category: 'technical',
    definitionEn:
      'A moving average smooths out price data by calculating the average price over a specific number of periods. The two most common types are the Simple Moving Average (SMA, equal weight to all periods) and the Exponential Moving Average (EMA, more weight to recent prices). Common periods are 50-day and 200-day.',
    definitionZh:
      '移动平均线通过计算特定周期内的平均价格来平滑价格数据。最常用的两种类型是简单移动平均线（SMA，各周期权重相等）和指数移动平均线（EMA，近期价格权重更大）。常用周期为50日和200日。',
    exampleEn:
      'The "Golden Cross" occurs when the 50-day MA crosses above the 200-day MA, which is considered a bullish signal. The opposite, a "Death Cross" (50-day crossing below 200-day), is bearish. These are widely watched by institutional investors.',
    exampleZh:
      '"金叉"是指50日移动平均线向上穿越200日移动平均线，被视为看涨信号。相反的"死叉"（50日线向下穿越200日线）则是看跌信号。这些信号受到机构投资者的广泛关注。',
    relatedTerms: ['macd', 'bollinger-bands', 'support-resistance'],
  },
  {
    id: 'volume',
    termEn: 'Volume',
    termZh: '成交量',
    category: 'technical',
    definitionEn:
      'Volume is the total number of shares traded during a specific time period. It is one of the most important indicators in technical analysis because it confirms the strength of a price movement. High volume during a price rise suggests strong buying interest, while high volume during a decline signals strong selling pressure.',
    definitionZh:
      '成交量是指在特定时间段内交易的股票总数。它是技术分析中最重要的指标之一，因为它能确认价格走势的强度。价格上涨时的高成交量表明买入兴趣强烈，而下跌时的高成交量则表示卖出压力大。',
    exampleEn:
      'If Nvidia\'s stock breaks above a resistance level on volume that is 3x the average daily volume, this breakout is more likely to be sustained compared to one on low volume, which could be a false breakout.',
    exampleZh:
      '如果英伟达的股价在3倍于平均日成交量的情况下突破阻力位，这种突破比低成交量的突破更有可能持续，后者可能是假突破。',
    relatedTerms: ['support-resistance', 'candlestick', 'macd'],
  },
  {
    id: 'support-resistance',
    termEn: 'Support / Resistance',
    termZh: '支撑位与阻力位',
    category: 'technical',
    definitionEn:
      'Support is a price level where buying interest is strong enough to prevent the price from falling further. Resistance is a price level where selling pressure is strong enough to prevent the price from rising further. These levels are identified by looking at historical price action where the stock has repeatedly bounced or stalled.',
    definitionZh:
      '支撑位是买方力量足以阻止价格继续下跌的价格水平。阻力位是卖方压力足以阻止价格继续上涨的价格水平。这些水平通过观察股票历史上反复反弹或停滞的价位来识别。',
    exampleEn:
      'If Microsoft has bounced off the $300 level three times in the past year, $300 is considered a strong support level. If it repeatedly fails to break above $350, that becomes a resistance level. A break above resistance often leads to a new uptrend.',
    exampleZh:
      '如果微软在过去一年中三次在300美元附近反弹，则300美元被视为强支撑位。如果它多次未能突破350美元，则350美元成为阻力位。突破阻力位往往意味着新一轮上涨趋势的开始。',
    relatedTerms: ['volume', 'candlestick', 'moving-average'],
  },
  {
    id: 'candlestick',
    termEn: 'Candlestick',
    termZh: 'K线（蜡烛图）',
    category: 'technical',
    definitionEn:
      'A candlestick chart displays a stock\'s open, high, low, and close prices for a given period. The body shows the range between the open and close, while the wicks (shadows) show the high and low. A green/white candle means the close was higher than the open (bullish); a red/black candle means the close was lower (bearish).',
    definitionZh:
      'K线图展示股票在特定周期内的开盘价、最高价、最低价和收盘价。实体部分显示开盘价与收盘价之间的范围，上下影线则显示最高价和最低价。绿色或白色K线表示收盘价高于开盘价（看涨），红色或黑色K线表示收盘价低于开盘价（看跌）。',
    exampleEn:
      'A "doji" candlestick, where the open and close are nearly identical, signals market indecision. When it appears after a long uptrend, it may indicate a potential reversal. A "hammer" pattern at a support level often signals a bullish reversal.',
    exampleZh:
      '"十字星"K线的开盘价和收盘价几乎相同，表示市场犹豫不决。当它出现在长期上涨趋势之后，可能预示潜在的反转。在支撑位出现的"锤子线"形态通常是看涨反转信号。',
    relatedTerms: ['support-resistance', 'volume', 'bollinger-bands'],
  },

  // ========== FINANCIAL (9 terms) ==========
  {
    id: 'pe-ratio',
    termEn: 'P/E Ratio (Price-to-Earnings Ratio)',
    termZh: '市盈率',
    category: 'financial',
    definitionEn:
      'The P/E ratio measures a company\'s current stock price relative to its earnings per share (EPS). It tells you how much investors are willing to pay for each dollar of earnings. A high P/E may indicate that the stock is overvalued or that investors expect high growth, while a low P/E may suggest undervaluation or low growth expectations.',
    definitionZh:
      '市盈率衡量公司当前股价与每股收益（EPS）的比值，反映投资者愿意为每一美元的盈利支付多少钱。高市盈率可能表示股票被高估或投资者预期高增长，低市盈率则可能表示被低估或增长预期较低。',
    exampleEn:
      'If a stock trades at $100 and its EPS is $5, the P/E ratio is 20x. The S&P 500\'s historical average P/E is about 15-17x. Growth stocks like tech companies often have P/E ratios of 30-50x or higher, reflecting expected future earnings growth.',
    exampleZh:
      '如果一只股票交易价格为100美元，每股收益为5美元，则市盈率为20倍。标普500的历史平均市盈率约为15-17倍。科技等成长股的市盈率通常为30-50倍甚至更高，反映了预期的未来盈利增长。',
    relatedTerms: ['eps', 'pb-ratio', 'market-cap'],
  },
  {
    id: 'eps',
    termEn: 'EPS (Earnings Per Share)',
    termZh: '每股收益',
    category: 'financial',
    definitionEn:
      'EPS represents the portion of a company\'s net profit allocated to each outstanding share of common stock. It is calculated by dividing net income (minus preferred dividends) by the weighted average number of shares outstanding. EPS is one of the most widely used metrics for evaluating a company\'s profitability.',
    definitionZh:
      '每股收益代表公司净利润分摊到每一股普通股上的金额。计算方法是用净利润（减去优先股股息）除以加权平均流通股数。每股收益是评估公司盈利能力最常用的指标之一。',
    exampleEn:
      'If a company has a net income of $10 billion and 5 billion shares outstanding, its EPS is $2.00. Analysts closely track quarterly EPS — if a company reports EPS of $2.10 when the consensus estimate was $2.00, it is said to have "beaten" earnings expectations.',
    exampleZh:
      '如果一家公司净利润为100亿美元，流通股为50亿股，则每股收益为2.00美元。分析师密切关注季度每股收益——如果公司公布的EPS为2.10美元而市场预期为2.00美元，则称为"超出"盈利预期。',
    relatedTerms: ['pe-ratio', 'net-income', 'revenue'],
  },
  {
    id: 'dividend-yield',
    termEn: 'Dividend Yield',
    termZh: '股息率',
    category: 'financial',
    definitionEn:
      'Dividend yield is the annual dividend payment per share divided by the stock\'s current price, expressed as a percentage. It shows how much cash flow you are getting for each dollar invested in a stock. It is especially important for income-focused investors seeking regular cash returns.',
    definitionZh:
      '股息率等于每股年度股息除以当前股价，以百分比表示。它反映了你每投资一美元能获得多少现金回报。对于寻求稳定现金收入的投资者来说，股息率尤其重要。',
    exampleEn:
      'If a stock trades at $100 and pays an annual dividend of $3 per share, its dividend yield is 3%. Utility companies and REITs often have yields of 3-6%, while high-growth tech companies may pay no dividend at all.',
    exampleZh:
      '如果一只股票交易价格为100美元，每年派发每股3美元的股息，则股息率为3%。公用事业公司和房地产投资信托基金（REITs）的股息率通常为3-6%，而高增长的科技公司可能完全不派发股息。',
    relatedTerms: ['stock', 'blue-chip', 'eps'],
  },
  {
    id: 'roe',
    termEn: 'ROE (Return on Equity)',
    termZh: '净资产收益率',
    category: 'financial',
    definitionEn:
      'ROE measures a company\'s profitability relative to shareholders\' equity. It is calculated by dividing net income by shareholders\' equity and is expressed as a percentage. ROE shows how effectively management is using shareholder capital to generate profits. A consistently high ROE (above 15%) is generally considered a sign of a well-managed company.',
    definitionZh:
      '净资产收益率（ROE）衡量公司相对于股东权益的盈利能力，等于净利润除以股东权益，以百分比表示。ROE反映管理层利用股东资本产生利润的效率。持续较高的ROE（超过15%）通常被视为公司管理良好的标志。',
    exampleEn:
      'If a company has net income of $500 million and shareholders\' equity of $2 billion, its ROE is 25%. Warren Buffett famously looks for companies with sustained ROE above 15% as a quality indicator.',
    exampleZh:
      '如果一家公司净利润为5亿美元，股东权益为20亿美元，则ROE为25%。巴菲特以寻找ROE持续高于15%的公司作为优质标的的筛选标准而闻名。',
    relatedTerms: ['net-income', 'eps', 'pe-ratio'],
  },
  {
    id: 'pb-ratio',
    termEn: 'P/B Ratio (Price-to-Book Ratio)',
    termZh: '市净率',
    category: 'financial',
    definitionEn:
      'The P/B ratio compares a company\'s market value to its book value (total assets minus total liabilities). A P/B below 1 means the stock trades below its book value, which could indicate undervaluation — or fundamental problems. Asset-heavy industries like banking often use P/B as a primary valuation metric.',
    definitionZh:
      '市净率将公司的市场价值与其账面价值（总资产减去总负债）进行比较。市净率低于1意味着股价低于账面价值，可能表示被低估——或存在根本性问题。银行等资产密集型行业通常以市净率作为主要估值指标。',
    exampleEn:
      'If a bank has a book value of $50 per share and its stock trades at $40, its P/B ratio is 0.8x, meaning the stock trades at a 20% discount to book value. During the 2008 crisis, many bank stocks traded below 0.5x book value.',
    exampleZh:
      '如果一家银行的每股账面价值为50美元，而股价为40美元，则市净率为0.8倍，即股价较账面价值折价20%。在2008年金融危机期间，许多银行股的市净率跌至0.5倍以下。',
    relatedTerms: ['pe-ratio', 'roe', 'market-cap'],
  },
  {
    id: 'revenue',
    termEn: 'Revenue',
    termZh: '营业收入',
    category: 'financial',
    definitionEn:
      'Revenue, also known as sales or the "top line," is the total amount of money a company earns from its business activities before any expenses are deducted. It is the first line on the income statement. Revenue growth is a key indicator of a company\'s ability to expand its business.',
    definitionZh:
      '营业收入，也称为销售额或"顶线"，是公司在扣除任何费用之前从其业务活动中获得的总收入。它是利润表的第一行。营收增长是衡量公司业务扩展能力的关键指标。',
    exampleEn:
      'Apple reported $383 billion in revenue for fiscal year 2023. Analysts often focus on year-over-year revenue growth rate — if a company grew revenue from $100M to $130M, that represents 30% YoY growth, which is strong for most industries.',
    exampleZh:
      '苹果公司2023财年营收为3830亿美元。分析师通常关注营收同比增长率——如果一家公司的营收从1亿美元增长到1.3亿美元，即同比增长30%，对大多数行业来说这是很强劲的增长。',
    relatedTerms: ['net-income', 'eps', 'pe-ratio'],
  },
  {
    id: 'net-income',
    termEn: 'Net Income',
    termZh: '净利润',
    category: 'financial',
    definitionEn:
      'Net income, also called the "bottom line," is a company\'s total profit after all expenses, taxes, and costs have been deducted from revenue. It represents the actual earnings available to shareholders and is the basis for calculating EPS. Positive net income indicates profitability, while negative net income indicates a loss.',
    definitionZh:
      '净利润，也称为"底线"，是公司从营收中扣除所有费用、税金和成本后的总利润。它代表可供股东分配的实际盈利，是计算每股收益的基础。正的净利润表示盈利，负的净利润则表示亏损。',
    exampleEn:
      'If a company has revenue of $1 billion, operating expenses of $700 million, and taxes of $75 million, its net income is approximately $225 million. Net profit margin (net income / revenue) of 22.5% would be considered excellent in most industries.',
    exampleZh:
      '如果一家公司营收为10亿美元，运营费用为7亿美元，税费为7500万美元，则净利润约为2.25亿美元。22.5%的净利润率（净利润/营收）在大多数行业中被认为是优秀的。',
    relatedTerms: ['revenue', 'eps', 'free-cash-flow'],
  },
  {
    id: 'free-cash-flow',
    termEn: 'Free Cash Flow',
    termZh: '自由现金流',
    category: 'financial',
    definitionEn:
      'Free cash flow (FCF) is the cash a company generates from its operations after deducting capital expenditures. It represents the money available for paying dividends, buying back shares, reducing debt, or making acquisitions. Many investors consider FCF a more reliable measure of financial health than net income because it is harder to manipulate.',
    definitionZh:
      '自由现金流（FCF）是公司从经营活动中产生的现金减去资本支出后的剩余现金。它代表可用于支付股息、回购股票、偿还债务或进行收购的资金。许多投资者认为自由现金流比净利润更能可靠地反映公司的财务健康状况，因为它更难被操纵。',
    exampleEn:
      'If a company generates $500 million in operating cash flow and spends $150 million on capital expenditures, its free cash flow is $350 million. Companies like Microsoft and Google consistently generate massive FCF, enabling them to fund buybacks and acquisitions.',
    exampleZh:
      '如果一家公司经营性现金流为5亿美元，资本支出为1.5亿美元，则自由现金流为3.5亿美元。微软和谷歌等公司持续产生大量自由现金流，使其能够进行股票回购和收购。',
    relatedTerms: ['net-income', 'revenue', 'debt-to-equity'],
  },
  {
    id: 'debt-to-equity',
    termEn: 'Debt-to-Equity Ratio',
    termZh: '资产负债率',
    category: 'financial',
    definitionEn:
      'The debt-to-equity ratio measures a company\'s financial leverage by comparing its total debt to shareholders\' equity. A higher ratio means the company relies more on borrowed money, which increases financial risk. Different industries have different typical D/E ratios — utilities and real estate tend to be higher, while tech companies tend to be lower.',
    definitionZh:
      '资产负债率通过比较总债务与股东权益来衡量公司的财务杠杆。比率越高，说明公司越依赖借款，财务风险越大。不同行业的资产负债率有不同的正常范围——公用事业和房地产行业通常较高，而科技公司通常较低。',
    exampleEn:
      'A company with $400 million in debt and $800 million in equity has a D/E ratio of 0.5, indicating conservative financing. A D/E ratio above 2.0 in a non-capital-intensive industry might raise concerns about excessive leverage and default risk.',
    exampleZh:
      '一家公司如果有4亿美元的债务和8亿美元的股东权益，资产负债率为0.5，表明融资策略较为保守。在非资本密集型行业中，资产负债率超过2.0可能会引发对过度杠杆和违约风险的担忧。',
    relatedTerms: ['roe', 'free-cash-flow', 'net-income'],
  },

  // ========== TRADING (9 terms) ==========
  {
    id: 'market-order',
    termEn: 'Market Order',
    termZh: '市价单',
    category: 'trading',
    definitionEn:
      'A market order is an instruction to buy or sell a stock immediately at the best available current price. Market orders guarantee execution but not price — in fast-moving markets, the actual execution price may differ from the last quoted price (known as slippage).',
    definitionZh:
      '市价单是以当前最佳可得价格立即买入或卖出股票的指令。市价单保证成交但不保证价格——在快速波动的市场中，实际成交价可能与最后报价不同（称为滑点）。',
    exampleEn:
      'If you place a market order to buy 100 shares of Apple when the quote is $175, you might actually pay $175.05 per share if the price moves up before your order is filled. For highly liquid stocks, slippage is usually minimal.',
    exampleZh:
      '如果你在苹果股票报价175美元时下市价单买入100股，如果在订单成交前价格上涨，你的实际成交价可能是175.05美元。对于流动性很好的股票，滑点通常很小。',
    relatedTerms: ['limit-order', 'bid-ask-spread', 'stop-loss'],
  },
  {
    id: 'limit-order',
    termEn: 'Limit Order',
    termZh: '限价单',
    category: 'trading',
    definitionEn:
      'A limit order is an instruction to buy or sell a stock at a specified price or better. A buy limit order will only execute at the limit price or lower; a sell limit order will only execute at the limit price or higher. Unlike market orders, limit orders guarantee price but not execution — the order may not be filled if the market never reaches your specified price.',
    definitionZh:
      '限价单是以指定价格或更优价格买入或卖出股票的指令。买入限价单只会在限价或更低价格成交；卖出限价单只会在限价或更高价格成交。与市价单不同，限价单保证价格但不保证成交——如果市场价格从未达到你指定的价格，订单可能不会被执行。',
    exampleEn:
      'If Tesla is trading at $250, you can place a buy limit order at $240. Your order will only execute if Tesla\'s price drops to $240 or below. This helps you avoid paying more than you\'re willing to, but the stock might never reach your price.',
    exampleZh:
      '如果特斯拉当前交易价格为250美元，你可以下一个240美元的买入限价单。只有当特斯拉股价跌至240美元或以下时，订单才会成交。这可以帮助你避免支付超出预期的价格，但股价也可能永远不会达到你的目标价。',
    relatedTerms: ['market-order', 'stop-loss', 'bid-ask-spread'],
  },
  {
    id: 'stop-loss',
    termEn: 'Stop Loss',
    termZh: '止损',
    category: 'trading',
    definitionEn:
      'A stop-loss order automatically sells a stock when its price falls to a predetermined level, limiting potential losses. Once the stop price is reached, the stop-loss converts to a market order. A stop-limit order combines a stop price with a limit price for more precise control but risks not executing if the price gaps past your limit.',
    definitionZh:
      '止损单是当股价跌至预设水平时自动卖出股票的指令，用于限制潜在损失。一旦触及止损价，止损单转化为市价单。止损限价单将止损价与限价结合，控制更精确，但如果价格跳空超过限价，则可能无法成交。',
    exampleEn:
      'If you buy a stock at $50 and set a stop-loss at $45, your maximum loss is limited to 10%. If bad earnings cause the stock to drop, your shares are automatically sold near $45, protecting you from further decline.',
    exampleZh:
      '如果你以50美元买入一只股票并设置45美元的止损，你的最大损失限制在10%。如果财报不佳导致股价下跌，你的股票会在45美元附近自动卖出，保护你免受进一步损失。',
    relatedTerms: ['market-order', 'limit-order', 'max-drawdown'],
  },
  {
    id: 'short-selling',
    termEn: 'Short Selling',
    termZh: '做空',
    category: 'trading',
    definitionEn:
      'Short selling is a trading strategy where an investor borrows shares and sells them, hoping to buy them back later at a lower price and pocket the difference. It allows traders to profit from declining stock prices. However, short selling carries theoretically unlimited risk because a stock\'s price can rise indefinitely.',
    definitionZh:
      '做空是一种交易策略，投资者借入股票并卖出，希望日后以更低的价格买回并赚取差价。它允许交易者从股价下跌中获利。然而，做空的风险理论上是无限的，因为股价可以无限上涨。',
    exampleEn:
      'If you short sell 100 shares of a stock at $50 and the price falls to $30, you buy back the shares for $3,000, earning a $2,000 profit. But if the price rises to $80 instead, you lose $3,000. The GameStop short squeeze of 2021 famously caused billions in losses for short sellers.',
    exampleZh:
      '如果你在50美元做空100股，股价跌到30美元时买回，花费3000美元，获利2000美元。但如果股价涨到80美元，你则亏损3000美元。2021年GameStop的逼空事件导致做空者损失数十亿美元。',
    relatedTerms: ['margin', 'stop-loss', 'bid-ask-spread'],
  },
  {
    id: 'margin',
    termEn: 'Margin',
    termZh: '保证金',
    category: 'trading',
    definitionEn:
      'Margin is borrowed money from a brokerage used to buy securities, with your existing holdings serving as collateral. Buying on margin amplifies both gains and losses. If your account value falls below the maintenance margin requirement, you will receive a margin call requiring you to deposit additional funds or sell positions.',
    definitionZh:
      '保证金是从券商借入的用于购买证券的资金，以你现有的持仓作为抵押。使用保证金交易会同时放大收益和亏损。如果你的账户价值低于维持保证金要求，你将收到追加保证金通知，需要追加资金或卖出持仓。',
    exampleEn:
      'With 50% initial margin, you can buy $20,000 worth of stock with only $10,000 of your own money. If the stock rises 20%, your return on equity is 40% (doubled by leverage). But if it falls 20%, you lose 40% — and a margin call could force you to sell at the worst time.',
    exampleZh:
      '在50%的初始保证金比例下，你只需10000美元自有资金就可以购买价值20000美元的股票。如果股票上涨20%，你的权益回报率为40%（杠杆翻倍）。但如果下跌20%，你就亏损40%——追加保证金通知可能迫使你在最糟糕的时候卖出。',
    relatedTerms: ['short-selling', 'stop-loss', 'market-order'],
  },
  {
    id: 'bid-ask-spread',
    termEn: 'Bid/Ask Spread',
    termZh: '买卖价差',
    category: 'trading',
    definitionEn:
      'The bid/ask spread is the difference between the highest price a buyer is willing to pay (bid) and the lowest price a seller is willing to accept (ask) for a stock. A narrow spread indicates high liquidity and lower trading costs, while a wide spread suggests lower liquidity and higher costs. The spread is essentially the cost of executing a trade immediately.',
    definitionZh:
      '买卖价差是买方愿意支付的最高价（买入价）与卖方愿意接受的最低价（卖出价）之间的差额。较窄的价差表示流动性高、交易成本低，而较宽的价差则意味着流动性低、交易成本高。价差实质上是立即执行交易的成本。',
    exampleEn:
      'Apple stock might have a bid of $174.98 and an ask of $175.02, giving a spread of $0.04 (very liquid). A small-cap stock might have a bid of $10.50 and an ask of $10.80 — a $0.30 spread that instantly costs you 2.8% upon buying.',
    exampleZh:
      '苹果股票的买入价可能是174.98美元，卖出价为175.02美元，价差为0.04美元（流动性很好）。一只小盘股的买入价可能是10.50美元，卖出价为10.80美元——0.30美元的价差意味着你买入时即刻承担2.8%的成本。',
    relatedTerms: ['market-order', 'limit-order', 'volume'],
  },
  {
    id: 'sharpe-ratio',
    termEn: 'Sharpe Ratio',
    termZh: '夏普比率',
    category: 'trading',
    definitionEn:
      'The Sharpe ratio measures risk-adjusted return by calculating the excess return (portfolio return minus risk-free rate) per unit of volatility (standard deviation). A higher Sharpe ratio indicates better risk-adjusted performance. Generally, a Sharpe ratio above 1.0 is considered good, above 2.0 is very good, and above 3.0 is excellent.',
    definitionZh:
      '夏普比率通过计算每单位波动率（标准差）的超额回报（投资组合回报减去无风险利率）来衡量风险调整后的收益。夏普比率越高，说明风险调整后的表现越好。一般认为夏普比率高于1.0为良好，高于2.0为优秀，高于3.0为卓越。',
    exampleEn:
      'If Portfolio A returns 12% with 10% volatility and the risk-free rate is 2%, its Sharpe ratio is (12%-2%)/10% = 1.0. Portfolio B returns 15% with 20% volatility, giving a Sharpe of 0.65. Despite higher returns, Portfolio B is worse on a risk-adjusted basis.',
    exampleZh:
      '如果投资组合A回报率12%、波动率10%，无风险利率2%，则夏普比率为(12%-2%)/10% = 1.0。投资组合B回报率15%、波动率20%，夏普比率为0.65。尽管B的回报率更高，但从风险调整角度看表现不如A。',
    relatedTerms: ['max-drawdown', 'annualized-return', 'stop-loss'],
  },
  {
    id: 'max-drawdown',
    termEn: 'Max Drawdown',
    termZh: '最大回撤',
    category: 'trading',
    definitionEn:
      'Maximum drawdown measures the largest peak-to-trough decline in an investment\'s value before a new peak is reached. It is expressed as a percentage and represents the worst-case scenario an investor would have experienced. Max drawdown is a crucial risk metric because it shows how much you could have lost if you bought at the peak and sold at the trough.',
    definitionZh:
      '最大回撤衡量投资组合从峰值到谷值的最大跌幅（在达到新高之前）。它以百分比表示，代表投资者可能经历的最坏情况。最大回撤是一个关键的风险指标，因为它反映了如果你在最高点买入、在最低点卖出会损失多少。',
    exampleEn:
      'If a portfolio grows from $100,000 to $150,000, then drops to $105,000 before recovering, the max drawdown is ($150,000-$105,000)/$150,000 = 30%. The S&P 500\'s max drawdown during the 2008 crisis was approximately 57%.',
    exampleZh:
      '如果一个投资组合从10万美元增长到15万美元，然后跌至10.5万美元后才恢复，则最大回撤为(15万-10.5万)/15万 = 30%。标普500指数在2008年金融危机期间的最大回撤约为57%。',
    relatedTerms: ['sharpe-ratio', 'stop-loss', 'annualized-return'],
  },
  {
    id: 'annualized-return',
    termEn: 'Annualized Return',
    termZh: '年化收益率',
    category: 'trading',
    definitionEn:
      'Annualized return is the geometric average return earned per year over a given time period, accounting for compounding. It allows investors to compare the performance of investments held for different lengths of time on an equal basis. It differs from a simple average return because it accounts for the compounding effect.',
    definitionZh:
      '年化收益率是在给定时间段内每年获得的几何平均回报率，考虑了复利效应。它允许投资者在相同基础上比较持有不同时间长度的投资的表现。它与简单平均回报率不同，因为它考虑了复利效果。',
    exampleEn:
      'If you invest $10,000 and it grows to $16,105 over 5 years, the annualized return is about 10% per year (not 61.05%/5 = 12.2%). The S&P 500 has delivered an annualized return of roughly 10% over the past century, including dividends.',
    exampleZh:
      '如果你投资10000美元，5年后增长到16105美元，年化收益率约为每年10%（而非61.05%/5 = 12.2%）。标普500指数在过去一个世纪的年化收益率（含股息）约为10%。',
    relatedTerms: ['sharpe-ratio', 'max-drawdown', 'dividend-yield'],
  },
];

export const glossaryMap = new Map<string, GlossaryTerm>(
  glossaryTerms.map((t) => [t.id, t])
);
