@include('tenant.students.id-cards.templates._back-shared', [
    'card' => $card,
    'layoutMode' => 'landscape',
    'variant' => 'double-frame',
    'accent' => '#1d3b8f',
    'topBarBg' => '#1d3b8f',
    'bottomBarBg' => '#1d3b8f',
    'accentSoft' => '#eef2ff',
    'accentText' => '#1e40af',
])
